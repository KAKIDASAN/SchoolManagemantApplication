CREATE TABLE `fee_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentFeeId` int NOT NULL,
	`studentId` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`paymentMethod` enum('cash','upi','bank_transfer','card','cheque','other') DEFAULT 'cash',
	`transactionId` varchar(255),
	`receiptNumber` varchar(100),
	`paymentDate` date NOT NULL,
	`receivedBy` varchar(255),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fee_payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `salary_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`employeeType` enum('teacher','staff') NOT NULL,
	`employeeId` int NOT NULL,
	`month` int NOT NULL,
	`year` int NOT NULL,
	`basicSalary` decimal(10,2) NOT NULL,
	`hra` decimal(10,2) DEFAULT '0',
	`da` decimal(10,2) DEFAULT '0',
	`ta` decimal(10,2) DEFAULT '0',
	`otherAllowances` decimal(10,2) DEFAULT '0',
	`pf` decimal(10,2) DEFAULT '0',
	`tax` decimal(10,2) DEFAULT '0',
	`otherDeductions` decimal(10,2) DEFAULT '0',
	`netSalary` decimal(10,2) NOT NULL,
	`status` enum('draft','generated','paid') DEFAULT 'draft',
	`paidDate` date,
	`payslipUrl` varchar(500),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `salary_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `staff_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100),
	`email` varchar(255),
	`phone` varchar(20),
	`designation` varchar(255),
	`department` varchar(255),
	`qualification` varchar(255),
	`experience` varchar(100),
	`dateOfJoining` date,
	`address` text,
	`city` varchar(100),
	`state` varchar(100),
	`profileImage` varchar(500),
	`assignedCourseIds` text,
	`status` enum('active','inactive') DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `staff_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `student_fees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`courseId` int,
	`totalFee` decimal(10,2) NOT NULL,
	`discount` decimal(10,2) DEFAULT '0',
	`paidAmount` decimal(10,2) DEFAULT '0',
	`pendingAmount` decimal(10,2) NOT NULL,
	`status` enum('pending','partial','paid','overdue') DEFAULT 'pending',
	`dueDate` date,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `student_fees_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `admin_credentials` MODIFY COLUMN `role` enum('admin','teacher','student','staff') NOT NULL DEFAULT 'admin';--> statement-breakpoint
ALTER TABLE `leave_requests` MODIFY COLUMN `applicantType` enum('student','teacher','staff') NOT NULL;