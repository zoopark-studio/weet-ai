import { Session, User } from '@supabase/supabase-js'

// Mock Data Store
let MOCK_PEOPLE = [
    {
        id: '1',
        user_id: 'mock-user-id',
        name: 'Me',
        location: 'Seoul',
        interests: ['Coding', 'AI'],
        notes: 'This is me!',
        created_at: new Date().toISOString()
    },
    {
        id: '2',
        user_id: 'mock-user-id',
        name: 'Alice',
        location: 'New York',
        interests: ['Design', 'Travel'],
        notes: 'Met at a conference',
        created_at: new Date().toISOString()
    },
    {
        id: '3',
        user_id: 'mock-user-id',
        name: 'Bob',
        location: 'Seoul',
        interests: ['Coffee', 'Music'],
        notes: 'High school friend',
        created_at: new Date().toISOString()
    }
]

let MOCK_RELATIONSHIPS = [
    {
        id: '101',
        user_id: 'mock-user-id',
        person_a_id: '1',
        person_b_id: '2',
        type: 'colleague',
        strength: 3,
        created_at: new Date().toISOString()
    },
    {
        id: '102',
        user_id: 'mock-user-id',
        person_a_id: '1',
        person_b_id: '3',
        type: 'friend',
        strength: 5,
        created_at: new Date().toISOString()
    }
]

const MOCK_USER: User = {
    id: 'mock-user-id',
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: new Date().toISOString()
}

const MOCK_SESSION: Session = {
    access_token: 'mock-token',
    refresh_token: 'mock-refresh',
    expires_in: 3600,
    token_type: 'bearer',
    user: MOCK_USER
}

// Helper to simulate async delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

class MockSupabaseClient {
    auth = {
        getSession: async () => ({ data: { session: MOCK_SESSION }, error: null }),
        getUser: async () => ({ data: { user: MOCK_USER }, error: null }),
        onAuthStateChange: (callback: any) => {
            callback('SIGNED_IN', MOCK_SESSION)
            return { data: { subscription: { unsubscribe: () => { } } } }
        },
        signInWithPassword: async () => ({ data: { session: MOCK_SESSION, user: MOCK_USER }, error: null }),
        signUp: async () => ({ data: { session: MOCK_SESSION, user: MOCK_USER }, error: null }),
        signOut: async () => {
            // In demo mode, sign out just reloads or does nothing meaningful
            return { error: null }
        }
    }

    from(table: string) {
        return new MockQueryBuilder(table)
    }
}

class MockQueryBuilder {
    table: string
    filters: any[] = []

    constructor(table: string) {
        this.table = table
    }

    select(columns: string) {
        return this
    }

    eq(column: string, value: any) {
        this.filters.push({ column, value, operator: 'eq' })
        return this
    }

    order(column: string) {
        return this
    }

    single() {
        return this.then((data: any) => {
            if (Array.isArray(data) && data.length > 0) return { data: data[0], error: null }
            return { data: null, error: { message: 'Not found' } }
        })
    }

    async insert(data: any) {
        await delay(300) // Simulate network
        const newItem = { ...data, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() }

        if (this.table === 'people') MOCK_PEOPLE.push(newItem)
        if (this.table === 'relationships') MOCK_RELATIONSHIPS.push(newItem)

        return { data: [newItem], error: null }
    }

    async delete() {
        await delay(300)
        // Apply filters to delete
        const idFilter = this.filters.find(f => f.column === 'id')
        if (idFilter) {
            if (this.table === 'people') {
                MOCK_PEOPLE = MOCK_PEOPLE.filter(p => p.id !== idFilter.value)
                // Cascade delete relationships
                MOCK_RELATIONSHIPS = MOCK_RELATIONSHIPS.filter(r => r.person_a_id !== idFilter.value && r.person_b_id !== idFilter.value)
            }
            if (this.table === 'relationships') {
                MOCK_RELATIONSHIPS = MOCK_RELATIONSHIPS.filter(r => r.id !== idFilter.value)
            }
        }
        return { error: null }
    }

    // Make the builder thenable to execute the query
    then(resolve: any, reject: any) {
        delay(100).then(() => {
            let result = this.table === 'people' ? [...MOCK_PEOPLE] : [...MOCK_RELATIONSHIPS]

            // Apply filters
            for (const filter of this.filters) {
                if (filter.operator === 'eq') {
                    result = result.filter((item: any) => item[filter.column] === filter.value)
                }
            }

            resolve({ data: result, error: null })
        })
    }
}

export const mockSupabase = new MockSupabaseClient()
