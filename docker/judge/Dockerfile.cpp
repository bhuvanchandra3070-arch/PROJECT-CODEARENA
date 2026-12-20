FROM gcc:14-bookworm

RUN useradd --no-create-home --shell /usr/sbin/nologin runner
USER runner
WORKDIR /sandbox
