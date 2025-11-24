'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import NetworkGraph from '@/components/NetworkGraph'
import FilterPanel from '@/components/FilterPanel'
import PersonDetail from '@/components/PersonDetail'
import PersonForm from '@/components/PersonForm'
import RelationshipForm from '@/components/RelationshipForm'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/providers/AuthProvider'
import type { Person, Relationship, GraphNode, GraphEdge } from '@/lib/types'
import { Plus, LogOut, UserPlus, Link as LinkIcon } from 'lucide-react'

export default function HomePage() {
  const { user, loading: authLoading, signOut } = useAuth()
  const router = useRouter()

  const [people, setPeople] = useState<Person[]>([])
  const [relationships, setRelationships] = useState<Relationship[]>([])
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null)
  const [filters, setFilters] = useState({
    location: '',
  })
  const [highlightedNodes, setHighlightedNodes] = useState<string[]>([])

  // Modal states
  const [showPersonForm, setShowPersonForm] = useState(false)
  const [showRelForm, setShowRelForm] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) loadData()
  }, [user])

  const loadData = async () => {
    if (!user) return

    const [peopleRes, relationshipsRes] = await Promise.all([
      supabase.from('people').select('*').eq('user_id', user.id),
      supabase.from('relationships').select('*').eq('user_id', user.id)
    ])

    if (peopleRes.data) setPeople(peopleRes.data)
    if (relationshipsRes.data) setRelationships(relationshipsRes.data)
  }

  // Filter logic
  useEffect(() => {
    if (!filters.location) {
      setHighlightedNodes([])
      return
    }

    const filtered = people
      .filter(p => p.location === filters.location)
      .map(p => p.id)

    setHighlightedNodes(filtered)
  }, [filters, people])

  if (authLoading || !user) return null

  // Transform data for graph
  const nodes: GraphNode[] = people.map(person => ({
    data: {
      id: person.id,
      label: person.name,
      person
    }
  }))

  const edges: GraphEdge[] = relationships.map(rel => ({
    data: {
      id: rel.id,
      source: rel.person_a_id,
      target: rel.person_b_id,
      relationship: rel,
      strength: rel.strength
    }
  }))

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background text-foreground font-sans">
      {/* Header */}
      <header className="h-16 border-b bg-white/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-20 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-primary/30">
            N
          </div>
          <h1 className="font-bold text-xl tracking-tight">Network Manager</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button size="sm" className="shadow-md shadow-primary/20" onClick={() => setShowPersonForm(true)}>
            <UserPlus className="w-4 h-4 mr-2" />
            Add Person
          </Button>
          <Button size="sm" variant="outline" className="bg-white/50 hover:bg-white" onClick={() => setShowRelForm(true)}>
            <LinkIcon className="w-4 h-4 mr-2" />
            Add Connection
          </Button>
          <div className="w-px h-6 bg-slate-200 mx-2" />
          <Button size="sm" variant="ghost" className="text-slate-500 hover:text-destructive" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <div className="flex-1 flex relative overflow-hidden">
        {/* Sidebar */}
        <div className="w-72 p-4 z-10 pointer-events-none">
          <div className="pointer-events-auto h-full">
            <FilterPanel
              locations={[...new Set(people.map(p => p.location).filter(Boolean) as string[])]}
              onFilterChange={setFilters}
              className="h-full shadow-xl shadow-slate-200/50 border-none bg-white/90 backdrop-blur-sm rounded-2xl"
            />
          </div>
        </div>

        {/* Main Graph Area */}
        <div className="flex-1 relative">
          {people.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <UserPlus className="w-10 h-10 text-slate-300" />
              </div>
              <p className="text-xl font-semibold text-slate-600">No people yet</p>
              <p className="text-sm text-slate-500 mt-2">Add your first contact to get started</p>
              <Button className="mt-6 shadow-lg shadow-primary/20" size="lg" onClick={() => setShowPersonForm(true)}>
                Add Person
              </Button>
            </div>
          ) : (
            <NetworkGraph
              nodes={nodes}
              edges={edges}
              onNodeClick={setSelectedPersonId}
              highlightedNodes={highlightedNodes}
            />
          )}
        </div>

        {/* Overlays */}
        {selectedPersonId && (
          <PersonDetail
            personId={selectedPersonId}
            onClose={() => setSelectedPersonId(null)}
            onUpdate={loadData}
          />
        )}

        {showPersonForm && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
            <PersonForm
              onSuccess={() => {
                setShowPersonForm(false)
                loadData()
              }}
              onCancel={() => setShowPersonForm(false)}
            />
          </div>
        )}

        {showRelForm && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
            <RelationshipForm
              onSuccess={() => {
                setShowRelForm(false)
                loadData()
              }}
              onCancel={() => setShowRelForm(false)}
            />
          </div>
        )}
      </div>
    </div>
  )
}
