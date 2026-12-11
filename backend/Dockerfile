FROM eclipse-temurin:25-jdk AS build

WORKDIR /app

COPY backend/gradlew ./
COPY backend/gradle/ gradle/
COPY backend/build.gradle backend/settings.gradle ./
RUN chmod +x gradlew && ./gradlew --no-daemon dependencies

COPY backend/src/ src/
RUN ./gradlew --no-daemon bootJar && \
    install -D "$(find build/libs -maxdepth 1 -name '*.jar' ! -name '*-plain.jar' -print -quit)" /app/app.jar

FROM eclipse-temurin:25-jre

WORKDIR /app
COPY --from=build /app/app.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
