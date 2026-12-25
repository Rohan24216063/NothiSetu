# NothiSetu Backend — Production Multi-Stage Dockerfile (Java 17 / Spring Boot 3.4.4)
FROM maven:3.9-eclipse-temurin-17-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S nothisetu && adduser -S nothisetu -G nothisetu
COPY --from=build /app/target/nothisetu-backend-*.jar /app/app.jar
USER nothisetu
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
  CMD wget -qO- http://127.0.0.1:8080/api/v1/public/health || exit 1
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
