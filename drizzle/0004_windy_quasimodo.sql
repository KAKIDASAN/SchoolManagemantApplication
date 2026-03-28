CREATE TABLE `announcements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` longtext,
	`category` enum('emergency','event','general') DEFAULT 'general',
	`priority` enum('high','medium','low') DEFAULT 'medium',
	`targetAudience` enum('all','students','staff','admin') DEFAULT 'all',
	`createdBy` int,
	`createdByRole` varchar(50),
	`isActive` tinyint DEFAULT 1,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `announcements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `assignment_submissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assignmentId` int NOT NULL,
	`studentId` int NOT NULL,
	`fileUrl` varchar(500),
	`fileName` varchar(255),
	`notes` text,
	`marks` int,
	`feedback` text,
	`status` enum('submitted','graded','late','resubmit') DEFAULT 'submitted',
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`gradedAt` timestamp,
	`gradedBy` int,
	CONSTRAINT `assignment_submissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `assignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseId` int NOT NULL,
	`teacherId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` longtext,
	`fileUrl` varchar(500),
	`fileName` varchar(255),
	`dueDate` date,
	`maxMarks` int DEFAULT 100,
	`isActive` tinyint DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `assignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `attendance_proofs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`courseId` int,
	`date` date NOT NULL,
	`imageUrl` varchar(500) NOT NULL,
	`description` text,
	`status` enum('pending','verified','rejected') DEFAULT 'pending',
	`verifiedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `attendance_proofs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `class_content` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseId` int NOT NULL,
	`teacherId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`contentType` enum('notes','ppt','pdf','video','link','other') DEFAULT 'notes',
	`fileUrl` varchar(500),
	`fileName` varchar(255),
	`todaysTopic` text,
	`tomorrowsTopic` text,
	`date` date,
	`isPublished` tinyint DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `class_content_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leave_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicantType` enum('student','teacher') NOT NULL,
	`applicantId` int NOT NULL,
	`leaveType` enum('sick','personal','emergency','vacation','other') DEFAULT 'personal',
	`startDate` date NOT NULL,
	`endDate` date NOT NULL,
	`reason` text,
	`status` enum('pending','approved','rejected') DEFAULT 'pending',
	`approvedBy` int,
	`approverRole` varchar(50),
	`approverNotes` text,
	`approvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leave_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `staff_attendance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`teacherId` int NOT NULL,
	`date` date NOT NULL,
	`status` enum('present','absent','late','half_day') DEFAULT 'present',
	`checkInTime` varchar(20),
	`checkOutTime` varchar(20),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `staff_attendance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `notifications` ADD `targetRole` varchar(50);--> statement-breakpoint
ALTER TABLE `notifications` ADD `relatedType` varchar(50);--> statement-breakpoint
ALTER TABLE `notifications` ADD `relatedId` int;--> statement-breakpoint
ALTER TABLE `teachers` ADD `department` varchar(255);--> statement-breakpoint
ALTER TABLE `teachers` ADD `staffType` enum('teaching','technical','management') DEFAULT 'teaching';