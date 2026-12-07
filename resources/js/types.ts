export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    current_team_id: number | null;
    current_team?: Team | null;
    teams?: Team[];
    created_at: string;
    updated_at: string;
}

export type TeamRole = 'owner' | 'admin' | 'member';

export interface TeamMember {
    id: number;
    team_id: number;
    user_id: number;
    role: TeamRole;
    user?: User;
}

export interface Team {
    id: number;
    name: string;
    owner_id: number;
    is_personal: boolean;
    owner?: User;
    memberships?: TeamMember[];
    created_at: string;
    updated_at: string;
}

export interface SharedProps {
    name: string;
    status: string | null;
    auth?: {
        user: User;
    };
    currentTeam?: Team | null;
    currentTeamRole?: TeamRole | null;
    teams?: Team[];
    [key: string]: unknown;
}
