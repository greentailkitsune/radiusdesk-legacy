/* Setup privileges */
GRANT ALL PRIVILEGES ON rd.* TO 'rd'@'%' WITH GRANT OPTION;
ALTER USER 'rd'@'%' IDENTIFIED WITH mysql_native_password BY 'rd';
FLUSH PRIVILEGES;
