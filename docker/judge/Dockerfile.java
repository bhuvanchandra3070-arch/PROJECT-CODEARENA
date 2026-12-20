FROM eclipse-temurin:21-jdk-alpine

RUN adduser -D -H -s /sbin/nologin runner
USER runner
WORKDIR /sandbox
