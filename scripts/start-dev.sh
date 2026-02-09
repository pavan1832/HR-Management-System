#!/bin/bash
bash scripts/start-mysql.sh
# Start Spring Boot in background
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Dserver.port=8080" &
SPRING_PID=$!

# Start Vite (Frontend)
vite

# Cleanup
kill $SPRING_PID
