'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Person } from "@/lib/types"
import { X } from "lucide-react"

interface PersonDetailProps {
    personId: string
    onClose: () => void
    onUpdate: () => void
    // In a real app, we might fetch data inside here or pass it in.
    // For MVP, let's assume we fetch or find it from context/props.
    // To keep it simple, I'll fetch it here or just accept the person object if available.
    // Let's fetch for robustness.
}

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

export default function PersonDetail({ personId, onClose, onUpdate }: PersonDetailProps) {
    const [person, setPerson] = useState<Person | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchPerson = async () => {
            const { data, error } = await supabase
                .from('people')
                .select('*')
                .eq('id', personId)
                .single()

            if (data) setPerson(data)
            setLoading(false)
        }
        fetchPerson()
    }, [personId])

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this person?')) return

        const { error } = await supabase
            .from('people')
            .delete()
            .eq('id', personId)

        if (!error) {
            onUpdate()
            onClose()
        }
    }

    if (loading) return <div className="p-4 bg-white rounded shadow">Loading...</div>
    if (!person) return null

    return (
        <Card className="absolute top-6 right-6 w-96 shadow-2xl shadow-slate-300/50 z-20 border-none bg-white/90 backdrop-blur-md rounded-2xl overflow-hidden animate-in slide-in-from-right-4 fade-in duration-300">
            <div className="h-24 bg-gradient-to-br from-primary/20 to-purple-500/20 relative">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClose}
                    className="absolute top-2 right-2 hover:bg-white/50 rounded-full w-8 h-8 p-0"
                >
                    <X className="h-4 w-4 text-slate-600" />
                </Button>
            </div>

            <div className="px-6 -mt-12 relative">
                <div className="w-24 h-24 bg-white rounded-2xl shadow-lg flex items-center justify-center text-4xl font-bold text-primary border-4 border-white">
                    {person.name.charAt(0)}
                </div>
            </div>

            <CardHeader className="pt-4 pb-2 px-6">
                <CardTitle className="text-2xl font-bold text-slate-800">{person.name}</CardTitle>
                {person.location && (
                    <p className="text-sm font-medium text-slate-500 flex items-center gap-1">
                        📍 {person.location}
                    </p>
                )}
            </CardHeader>

            <CardContent className="space-y-6 px-6 pb-8">
                {person.contact && (
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Contact</h4>
                        <p className="text-sm font-medium text-slate-700">{person.contact}</p>
                    </div>
                )}

                {person.interests && person.interests.length > 0 && (
                    <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Interests</h4>
                        <div className="flex flex-wrap gap-2">
                            {person.interests.map((interest, i) => (
                                <span key={i} className="px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full border border-primary/10">
                                    {interest}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {person.notes && (
                    <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Notes</h4>
                        <p className="text-sm text-slate-600 leading-relaxed">{person.notes}</p>
                    </div>
                )}

                <div className="pt-4 flex gap-3">
                    <Button variant="outline" className="flex-1 border-slate-200 hover:bg-slate-50" onClick={() => alert('Edit feature coming soon!')}>
                        Edit
                    </Button>
                    <Button variant="destructive" className="flex-1 bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/20" onClick={handleDelete}>
                        Delete
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
