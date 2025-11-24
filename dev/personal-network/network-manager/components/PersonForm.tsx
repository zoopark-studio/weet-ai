'use client'

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/providers/AuthProvider"

interface PersonFormProps {
    onSuccess: () => void
    onCancel: () => void
}

export default function PersonForm({ onSuccess, onCancel }: PersonFormProps) {
    const { user } = useAuth()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        contact: '',
        interests: '', // comma separated
        notes: ''
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return
        setLoading(true)

        const interestsArray = formData.interests.split(',').map(s => s.trim()).filter(Boolean)

        const { error } = await supabase.from('people').insert({
            user_id: user.id,
            name: formData.name,
            location: formData.location,
            contact: formData.contact,
            interests: interestsArray,
            notes: formData.notes
        })

        setLoading(false)
        if (!error) {
            onSuccess()
        } else {
            alert('Error adding person: ' + error.message)
        }
    }

    return (
        <Card className="w-96 shadow-xl">
            <CardHeader>
                <CardTitle>Add New Person</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm font-medium">Name</label>
                        <Input
                            required
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="John Doe"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Location</label>
                        <Input
                            value={formData.location}
                            onChange={e => setFormData({ ...formData, location: e.target.value })}
                            placeholder="Seoul, Korea"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Contact</label>
                        <Input
                            value={formData.contact}
                            onChange={e => setFormData({ ...formData, contact: e.target.value })}
                            placeholder="010-1234-5678"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Interests (comma separated)</label>
                        <Input
                            value={formData.interests}
                            onChange={e => setFormData({ ...formData, interests: e.target.value })}
                            placeholder="Coding, Hiking, Coffee"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Notes</label>
                        <Input
                            value={formData.notes}
                            onChange={e => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Met at conference..."
                        />
                    </div>

                    <div className="flex gap-2 pt-2">
                        <Button type="submit" className="flex-1" disabled={loading}>
                            {loading ? 'Saving...' : 'Save'}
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
