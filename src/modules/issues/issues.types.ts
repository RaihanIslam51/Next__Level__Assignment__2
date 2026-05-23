export interface CreateIssueDto {
    title: string;
    description: string;
    type: 'bug' | 'feature_request';
}

export interface UpdateIssueDto {
    title?: string;
    description?: string;
    type?: 'bug' | 'feature_request';
    status?: 'open' | 'in_progress' | 'resolved';
}

export interface IssueFilters {
    sort?: string;
    type?: string;
    status?: string;
}

export interface Reporter {
    id: number;
    name: string;
    role: string;
}

export interface IssueResponse {
    id: number;
    title: string;
    description: string;
    type: string;
    status: string;
    reporter?: Reporter | null;
    created_at: Date;
    updated_at: Date;
}
