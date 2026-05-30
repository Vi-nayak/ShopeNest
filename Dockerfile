# Stage 1: Build the JAR file
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Copy the pom.xml and source code
COPY pom.xml .
COPY src ./src

# Build the project and package as JAR, skipping tests for fast compilation
RUN mvn clean package -DskipTests

# Stage 2: Create the runtime JRE image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copy the JAR from the build stage
COPY --from=build /app/target/shopnest-0.0.1-SNAPSHOT.jar app.jar

# Expose port 8080
EXPOSE 8080

# Run the spring-boot jar with the docker profile enabled
ENTRYPOINT ["java", "-Dspring.profiles.active=docker", "-jar", "app.jar"]
