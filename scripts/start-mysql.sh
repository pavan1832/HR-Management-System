#!/bin/bash
set -e

# Setup MySQL data directory if it doesn't exist or is invalid
if [ ! -d ".data/mysql/mysql" ]; then
    echo "Initializing MySQL data directory..."
    rm -rf .data/mysql
    mkdir -p .data/mysql
    mysqld --initialize-insecure --datadir=$PWD/.data/mysql
fi

# Start MySQL in background
echo "Starting MySQL..."
mysqld --datadir=$PWD/.data/mysql --socket=$PWD/.data/mysql/mysql.sock --port=3306 --bind-address=0.0.0.0 &
MYSQL_PID=$!

# Wait for MySQL to start
echo "Waiting for MySQL to start..."
for i in {1..30}; do
    if mysqladmin ping --socket=$PWD/.data/mysql/mysql.sock --silent; then
        echo "MySQL is up!"
        break
    fi
    sleep 1
done

# Create Database if not exists
echo "Creating database 'hrms'..."
mysql -u root --socket=$PWD/.data/mysql/mysql.sock -e "CREATE DATABASE IF NOT EXISTS hrms;"
mysql -u root --socket=$PWD/.data/mysql/mysql.sock -e "ALTER USER 'root'@'localhost' IDENTIFIED BY 'password';"

echo "MySQL setup complete."
