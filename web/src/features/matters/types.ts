export interface MatterDto {
    id: string;
    firmId: string;
    matterReference: string;
    name: string;
    isArchived: boolean;
    createdAt: string;
    updatedAt: string;
    users: string[];
    clients: string[];
    clientIds: string[];
    assignedUserIds: string[];
}