---
title: "Install the PHP extension on Docker, Laravel Forge and web hosts"
description: "Install ext-oxmark in Docker images, on Laravel Forge and VPS servers, on Upsun, AWS Lambda and shared hosting, and see which hosts cannot run it."
---

# Install on servers and hosts

The [Composer library](/php/library) needs the native
[`oxmark` extension](/php/extension), so your host must let you add a PHP
extension. This page gives the steps for common platforms, and lists those
where it is not possible. The hosts' rules were read in their documentation in
December 2026.

| Platform | Can you install it? | How |
| --- | --- | --- |
| Docker, FrankenPHP | Yes | [PIE in the Dockerfile](#docker) |
| Your own server or VPS | Yes | [PIE](#ubuntu-and-debian-servers) |
| Laravel Forge | Yes | [A recipe run as root](#laravel-forge) |
| Upsun (Platform.sh) | Yes | [PIE in the build hook](#upsun) |
| AWS Lambda with Bref | Yes, compiled from source | [A layer or a container image](#aws-lambda-with-bref) |
| alwaysdata, DreamHost | Yes, if the server's glibc is recent enough | [A line in `php.ini`](#shared-hosting-with-your-own-php-ini) |
| Heroku, DigitalOcean App Platform, Clever Cloud | Only with a Dockerfile | [Container platforms](#container-platforms) |
| Laravel Cloud | Not supported by the host | [Details](#where-it-cannot-be-installed) |
| OVHcloud web hosting, Hostinger web and cloud hosting, hosting.com shared hosting | No | [Alternatives](#where-it-cannot-be-installed) |

## What the server needs

- PHP 8.4 or later, on Linux or macOS. Windows is not supported.
- For the prebuilt binary: PHP 8.4 or 8.5, on x86_64 or arm64, and on Linux
  either musl (Alpine) or **glibc 2.35 or later**.

`ldd --version` prints the glibc version. Ubuntu 22.04 and Debian 12 are recent
enough. Debian 11, Amazon Linux 2023 and the RHEL 9 family (AlmaLinux, Rocky
Linux) are not. There, PIE still downloads the binary, but PHP refuses to load it:

```text
version `GLIBC_2.35' not found (required by oxmark.so)
```

On those systems, [build the extension from source](/php/extension#from-source).

## Docker

PIE is published as an image that holds only its executable. Mount it during
the build, so that it does not stay in your image.

::: code-group

```dockerfile [Debian]
FROM php:8.4-fpm

RUN --mount=type=bind,from=ghcr.io/php/pie:bin,source=/pie,target=/usr/local/bin/pie \
    set -eux; \
    apt-get update; \
    apt-get install -y --no-install-recommends unzip; \
    rm -rf /var/lib/apt/lists/*; \
    pie install oxmark/oxmark-php-ext; \
    php --ri oxmark
```

```dockerfile [Alpine]
FROM php:8.4-fpm-alpine

RUN --mount=type=bind,from=ghcr.io/php/pie:bin,source=/pie,target=/usr/local/bin/pie \
    set -eux; \
    pie install oxmark/oxmark-php-ext; \
    php --ri oxmark
```

```dockerfile [FrankenPHP]
FROM dunglas/frankenphp:php8.4

RUN --mount=type=bind,from=ghcr.io/php/pie:bin,source=/pie,target=/usr/local/bin/pie \
    set -eux; \
    apt-get update; \
    apt-get install -y --no-install-recommends unzip; \
    rm -rf /var/lib/apt/lists/*; \
    pie install oxmark/oxmark-php-ext; \
    php --ri oxmark
```

:::

The same steps work for the `cli`, `apache` and `zts` variants. PIE picks the
matching binary and enables it. It also warns that build tools are missing:
ignore this, the prebuilt binary does not need them. The last line makes the
build fail if PHP cannot load the extension.

For reproducible images, pin the version:
`pie install oxmark/oxmark-php-ext:0.6.2`.

If Composer runs in another image, such as `composer:2`, that image does not
have the extension. Pass `--ignore-platform-req=ext-oxmark` to
`composer install` there.

## Ubuntu and Debian servers

These steps are for PHP from the `ondrej/php` packages, where each version has
its own command (`php8.4`, `php8.5`). Run them as root, with the version your
site uses:

```sh
apt-get update && apt-get install -y unzip
curl -fsSL -o /usr/local/bin/pie https://github.com/php/pie/releases/latest/download/pie.phar

php8.4 /usr/local/bin/pie install oxmark/oxmark-php-ext
php8.4 --ri oxmark

systemctl restart php8.4-fpm
```

PIE installs the extension for the PHP that runs it, and enables it for both
the command line and PHP-FPM. Repeat the last three commands for each PHP
version. Restart queue workers, Octane and other long-running PHP processes
too.

Patch updates of PHP (8.4.1 to 8.4.2) keep the extension working. Install it
again when you move to another minor version, such as 8.4 to 8.5.

## Laravel Forge

Forge servers run Ubuntu and give you root access, so the steps above apply. A
[recipe](https://forge.laravel.com/docs/recipes) runs them on all your servers
at once:

1. Check the PHP version of your site in Forge. It must be 8.4 or 8.5.
2. On the **Recipes** page, click **New recipe** and choose the user `root`.
3. Paste this script, with your PHP version on the second line:

   ```sh
   set -e
   PHP=8.4

   apt-get update && apt-get install -y unzip
   curl -fsSL -o /usr/local/bin/pie https://github.com/php/pie/releases/latest/download/pie.phar
   php$PHP /usr/local/bin/pie install oxmark/oxmark-php-ext
   php$PHP --ri oxmark
   systemctl restart php$PHP-fpm
   ```

4. Run the recipe on your servers. Its log must end with the version of the
   extension.
5. Restart your queue workers, Horizon and Octane, then deploy the site that
   requires `oxmark/oxmark`.

Do this before the first deployment that needs the library: `composer install`
fails while the extension is missing. Run the recipe again on new servers, and
when you install another PHP version.

## Upsun

Upsun, formerly Platform.sh, documents
[custom PHP extensions](https://developer.upsun.com/docs/languages/php/extensions#custom-php-extensions).
The system directories are read-only, so install the extension in the
application directory during the build:

```yaml
applications:
  myapp:
    type: "php:8.4"
    build:
      flavor: none
    variables:
      php:
        extension: /app/oxmark.so
    hooks:
      build: |
        set -e
        curl -fsSL -o /tmp/pie.phar https://github.com/php/pie/releases/latest/download/pie.phar
        INSTALL_ROOT=/app/.global php /tmp/pie.phar install --skip-enable-extension oxmark/oxmark-php-ext
        cp "/app/.global$(php -r 'echo ini_get("extension_dir");')/oxmark.so" /app/oxmark.so
        php -d extension=/app/oxmark.so --ri oxmark
        composer install --no-dev --no-interaction --ignore-platform-req=ext-oxmark
```

`flavor: none` turns off Upsun's own `composer install`, which runs before the
hook and would fail because the extension is not there yet. Keep the other
commands of your build hook after these.

## AWS Lambda with Bref

Bref runs on Amazon Linux 2023, whose glibc is too old for the prebuilt
binary. Compile the extension in Bref's build image:

```dockerfile
FROM bref/build-php-84:3 AS oxmark
# Bref's own libraries break dnf, hence the empty LD_LIBRARY_PATH.
RUN LD_LIBRARY_PATH= dnf install -y clang-devel gcc make autoconf libtool tar gzip
RUN curl -fsSL https://sh.rustup.rs | sh -s -- -y --profile minimal
WORKDIR /src
RUN curl -fsSL https://github.com/oxmark/oxmark-php-ext/archive/refs/tags/v0.6.2.tar.gz \
    | tar xz --strip-components=1
RUN . "$HOME/.cargo/env" && phpize && ./configure && make
RUN echo 'extension=/opt/bref/extensions/oxmark.so' > /tmp/ext-oxmark.ini

FROM bref/php-84:3
COPY --from=oxmark /src/modules/oxmark.so /opt/bref/extensions/oxmark.so
COPY --from=oxmark /tmp/ext-oxmark.ini /opt/bref/etc/php/conf.d/ext-oxmark.ini
COPY . /var/task
ENV BREF_RUNTIME=fpm
CMD ["public/index.php"]
```

This is a [container image](https://bref.sh/docs/deploy/docker) for a web
application. To deploy a layer instead, start the second stage from `scratch`,
keep only its first two `COPY` lines, then follow Bref's guide to
[custom extensions](https://bref.sh/docs/environment/php#custom-extensions).
On arm64 functions, use Bref's `arm-` images.

## Shared hosting with your own `php.ini`

Some shared hosts let you load your own `.so` file. Their documentation says so
for:

- [alwaysdata](https://help.alwaysdata.com/en/docs/web-hosting/languages/php/extensions/):
  add the line in **Environment > PHP**, or for one site in **Web > Sites**.
- [DreamHost](https://help.dreamhost.com/hc/en-us/articles/214893957-Enable-PHP-extensions-and-loaders):
  add the line to the `phprc` file of your PHP version.

Over SSH, check the server first:

```sh
uname -m                           # x86_64 or aarch64 (arm64)
ldd --version | head -n 1          # must be 2.35 or later
php -v                             # 8.4 or 8.5, NTS or ZTS
```

Then download the matching file from the
[latest release](https://github.com/oxmark/oxmark-php-ext/releases/latest).
For PHP 8.4 NTS on x86_64:

```sh
mkdir -p ~/php-extensions && cd ~/php-extensions
curl -fsSLO https://github.com/oxmark/oxmark-php-ext/releases/download/v0.6.2/php_oxmark-v0.6.2_php8.4-x86_64-linux-glibc-nts.zip
unzip -o php_oxmark-v0.6.2_php8.4-x86_64-linux-glibc-nts.zip oxmark.so
php -d extension="$PWD/oxmark.so" --ri oxmark
```

If the last command prints the version, add the absolute path to the PHP
configuration, in the place your host gives above:

```ini
extension=/home/your-account/php-extensions/oxmark.so
```

The `php` command and your site can use different PHP versions. Take the file
for the version of the site.

## Container platforms

The PHP runtimes of these platforms only offer a fixed list of extensions, and
oxmark is not in it. They all run a Dockerfile too, so use the
[Docker steps](#docker):

- **Heroku**: the PHP buildpack installs only
  [the extensions Heroku provides](https://devcenter.heroku.com/articles/php-support#available-built-in-extensions).
  Deploy a Docker image with
  [`heroku.yml`](https://devcenter.heroku.com/articles/build-docker-images-heroku-yml),
  on Cedar-generation apps.
- **DigitalOcean App Platform**: its PHP buildpack offers the same extensions
  as Heroku. Put a `Dockerfile` at the root of the repository, and App
  Platform [uses it instead](https://docs.digitalocean.com/products/app-platform/reference/dockerfile/).
- **Clever Cloud**: the PHP runtime has
  [its own list of extensions](https://www.clever.cloud/developers/doc/deploy/applications/php/extensions/).
  Create a
  [Docker application](https://www.clever.cloud/developers/doc/deploy/applications/docker/)
  instead. It must listen on port 8080.

## Where it cannot be installed

- **OVHcloud web hosting** (shared plans): you choose the
  [PHP version and environment](https://docs.ovhcloud.com/en/guides/web-cloud/web-hosting/configure-your-web-hosting),
  not the extensions. A customer
  [quotes OVHcloud support](https://community.ovhcloud.com/t/est-il-possible-de-disposer-de-php-ldap-sur-un-hebergement-mutualise/4385)
  saying that libraries cannot be added on shared plans. An OVHcloud VPS works.
- **Hostinger web and cloud hosting**:
  [`php.ini` is not accessible](https://www.hostinger.com/support/which-php-extensions-and-configuration-options-are-supported-at-hostinger/),
  so you can only switch on the extensions Hostinger offers. A Hostinger VPS
  works.
- **hosting.com shared hosting** (formerly A2 Hosting):
  [third-party extensions are refused](https://kb.hosting.com/docs/do-you-support-pecl)
  on shared accounts, and allowed on a VPS or a dedicated server.
- **Laravel Cloud**: oxmark is neither in its
  [list of extensions](https://cloud.laravel.com/docs/environments#php-extensions)
  nor in its [build add-ons](https://cloud.laravel.com/docs/build-add-ons), and
  its documentation gives no way to add your own.

On other shared hosts, ask support this question: "Can I load my own PHP
extension, a `.so` file, from `php.ini`?" A control panel that only lets you
tick extensions in a list is not enough.

If the answer is no, you can:

- move the site to a VPS or to a host that runs Docker images;
- render the Markdown elsewhere, for example in your CI or on your computer,
  and deploy the HTML;
- keep a pure PHP library, such as league/commonmark, on that host.
