# syntax=docker/dockerfile:1

# Stage 1: Build
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /workspace

# Copy Maven wrapper and POM first for dependency layer caching
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw dependency:go-offline -B

# Copy source code and build production jar
COPY src/ src/
RUN ./mvnw clean package -DskipTests -B

# Extract Spring Boot layered jar for optimal Docker caching
WORKDIR /workspace/target/extracted
RUN java -Djarmode=layertools -jar /workspace/target/*.jar extract

# Stage 2: Runtime
FROM eclipse-temurin:21-jre-alpine AS runner
WORKDIR /app

# Create a dedicated non-root system user and group for security
RUN addgroup -S -g 10001 appgroup && adduser -S -u 10001 -G appgroup -h /app -s /sbin/nologin appuser
RUN mkdir -p /var/lib/portfolio/media && chown -R appuser:appgroup /var/lib/portfolio

# Copy layered jar dependencies and application classes with non-root ownership
COPY --from=builder --chown=appuser:appgroup /workspace/target/extracted/dependencies/ ./
COPY --from=builder --chown=appuser:appgroup /workspace/target/extracted/spring-boot-loader/ ./
COPY --from=builder --chown=appuser:appgroup /workspace/target/extracted/snapshot-dependencies/ ./
COPY --from=builder --chown=appuser:appgroup /workspace/target/extracted/application/ ./

USER appuser:appgroup

EXPOSE 8080

ENV SERVER_PORT=8080 \
    SPRING_PROFILES_ACTIVE=prod

# Container healthcheck testing the readiness endpoint
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/api/v1/health/ready || exit 1

ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
