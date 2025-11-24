'use client'

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/providers/AuthProvider"
import { Person } from "@/lib/types"

interface RelationshipFormProps {
    onSuccess: () => void
    onCancel: () => void
}

export default function RelationshipForm({ onSuccess, onCancel }: RelationshipFormProps) {
    const { user } = useAuth()
    const [loading, setLoading] = useState(false)
    const [people, setPeople] = useState<Person[]>([])
    const [formData, setFormData] = useState({
        person_a_id: '',
        person_b_id: '',
        type: 'friend',
        strength: 3
    })

    useEffect(() => {
        const fetchPeople = async () => {
            const { data } = await supabase.from('people').select('id, name').order('name')
            if (data) setPeople(data as Person[])
        }
        fetchPeople()
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return
        if (formData.person_a_id === formData.person_b_id) {
            alert("Cannot connect a person to themselves")
            return
        }
        setLoading(true)

        const { error } = await supabase.from('relationships').insert({
            user_id: user.id,
            person_a_id: formData.person_a_id,
            person_b_id: formData.person_b_id,
            type: formData.type,
            strength: formData.strength
        })

        setLoading(false)
        if (!error) {
            onSuccess()
        } else {
            alert('Error adding relationship: ' + error.message)
        }
    }

    return (
        <Card className="w-96 shadow-xl">
            <CardHeader>
                <CardTitle>Add Connection</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm font-medium">Person A</label>
                        <select
                            className="w-full p-2 border rounded-md"
                            value={formData.person_a_id}
                            onChange={e => setFormData({ ...formData, person_a_id: e.target.value })}
                            required
                        >
                            <option value="">Select Person...</option>
                            {people.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium">Person B</label>
                        <select
                            className="w-full p-2 border rounded-md"
                            value={formData.person_b_id}
                            onChange={e => setFormData({ ...formData, person_b_id: e.target.value })}
                            required
                        >
                            <option value="">Select Person...</option>
                            {people.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium">Type</label>
                        <select
                            className="w-full p-2 border rounded-md"
                            value={formData.type}
                            onChange={e => setFormData({ ...formData, type: e.target.value })}
                        >
                            <option value="friend">Friend</option>
                            <option value="family">Family</option>
                            <option value="colleague">Colleague</option>
                            <option value="business">Business</option>
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium">Strength (1-5)</label>
                        <input
                            type="range"
                            min="1"
                            max="5"
                            className="w-full"
                            value={formData.strength}
                            onChange={e => setFormData({ ...formData, strength: parseInt(e.target.value) })}
                        />
                        <div className="text-center text-sm text-muted-foreground">{formData.strength}</div>
                    </div>

                    <div className="flex gap-2 pt-2">
                        <Button type="submit" className="flex-1" disabled={loading}>
                            Connect
                        </Button>
                        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
