-- CreateTable
CREATE TABLE `accounts_customuser` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `password` VARCHAR(128) NOT NULL,
    `last_login` DATETIME(6) NULL,
    `is_superuser` BOOLEAN NOT NULL,
    `username` VARCHAR(150) NULL,
    `first_name` VARCHAR(150) NOT NULL,
    `last_name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `is_staff` BOOLEAN NOT NULL,
    `is_active` BOOLEAN NOT NULL,
    `date_joined` DATETIME(6) NOT NULL,
    `national_code` VARCHAR(10) NOT NULL,
    `phone_number` VARCHAR(13) NOT NULL,
    `verifiedAt` DATETIME(6) NULL,

    UNIQUE INDEX `accounts_customuser_email_key`(`email`),
    UNIQUE INDEX `accounts_customuser_national_code_key`(`national_code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
