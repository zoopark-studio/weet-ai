export type RelationshipType = 'family' | 'friend' | 'colleague' | 'business'

export interface Person {
    id: string
    user_id: string
    name: string
    birth_date?: string
    contact?: string
    location?: string
    interests?: string[]
    notes?: string
    created_at: string
    updated_at: string
}

export interface Relationship {
    id: string
    user_id: string
    person_a_id: string
    person_b_id: string
    type: RelationshipType
    strength: 1 | 2 | 3 | 4 | 5
    notes?: string
    created_at: string
}

export interface GraphNode {
    data: {
        id: string
        label: string
        person: Person
        highlighted?: boolean
        dimmed?: boolean
    }
}

export interface GraphEdge {
    data: {
        id: string
        source: string
        target: string
        relationship: Relationship
        strength: number
    }
}
