# syntax=docker/dockerfile:1

# ---------- Etapa 1: compilar ----------
FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /build

COPY pom.xml .

# Cachea las dependencias: si solo cambia el codigo, el rebuild es mucho mas rapido.
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q dependency:go-offline

COPY src ./src

RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -DskipTests package

# ---------- Etapa 2: ejecutar ----------
FROM eclipse-temurin:17-jre

WORKDIR /app

RUN groupadd --system spring && useradd --system --gid spring spring

COPY --from=build /build/target/*.jar /app/app.jar

RUN mkdir -p /app/data \
    && chown -R spring:spring /app

USER spring

ENV SERVER_PORT=8080

EXPOSE 8080

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
