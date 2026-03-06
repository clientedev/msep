CREATE TABLE `capabilities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`competencyId` int NOT NULL,
	`description` text NOT NULL,
	`order` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `capabilities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `competencies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`curriculumUnitId` int NOT NULL,
	`code` varchar(50) NOT NULL,
	`description` text NOT NULL,
	`type` enum('technical','socioemotional','basic') NOT NULL,
	`order` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `competencies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `curriculumUnits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`module` enum('basic','specific_i','specific_ii') NOT NULL,
	`hours` int NOT NULL,
	`objective` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `curriculumUnits_id` PRIMARY KEY(`id`),
	CONSTRAINT `curriculumUnits_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `evaluationCriteria` (
	`id` int AUTO_INCREMENT NOT NULL,
	`competencyId` int NOT NULL,
	`description` text NOT NULL,
	`type` enum('criterion','evidence') NOT NULL,
	`order` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `evaluationCriteria_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `studentEvaluations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`competencyId` int NOT NULL,
	`curriculumUnitId` int NOT NULL,
	`status` enum('achieved','developing','not_achieved','not_started') NOT NULL DEFAULT 'not_started',
	`notes` text,
	`evaluationDate` timestamp NOT NULL DEFAULT (now()),
	`evaluatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `studentEvaluations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `studentProgress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`curriculumUnitId` int,
	`totalCompetencies` int NOT NULL DEFAULT 0,
	`achievedCompetencies` int NOT NULL DEFAULT 0,
	`developingCompetencies` int NOT NULL DEFAULT 0,
	`progressPercentage` decimal(5,2) NOT NULL DEFAULT '0.00',
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `studentProgress_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `students` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255),
	`registrationNumber` varchar(50),
	`status` enum('active','inactive','graduated') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `students_id` PRIMARY KEY(`id`),
	CONSTRAINT `students_registrationNumber_unique` UNIQUE(`registrationNumber`)
);
