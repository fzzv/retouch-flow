-- CreateTable
CREATE TABLE `image_nodes` (
    `id` VARCHAR(191) NOT NULL,
    `project_id` VARCHAR(191) NOT NULL,
    `parent_id` VARCHAR(191) NULL,
    `type` ENUM('original', 'ai_edit') NOT NULL DEFAULT 'original',
    `status` ENUM('pending', 'processing', 'done', 'failed') NOT NULL DEFAULT 'done',
    `image_url` VARCHAR(500) NULL,
    `thumb_url` VARCHAR(500) NULL,
    `description` VARCHAR(500) NULL,
    `prompt` TEXT NULL,
    `parameters` TEXT NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `image_nodes_project_id_idx`(`project_id`),
    INDEX `image_nodes_parent_id_idx`(`parent_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `image_nodes` ADD CONSTRAINT `image_nodes_project_id_fkey` FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `image_nodes` ADD CONSTRAINT `image_nodes_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `image_nodes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
