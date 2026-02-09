#!/bin/bash
bash scripts/start-mysql.sh
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Dserver.port=8080" &
