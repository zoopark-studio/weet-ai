import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface FilterPanelProps {
    locations: string[]
    onFilterChange: (filters: any) => void
    className?: string
}

export default function FilterPanel({ locations, onFilterChange, className }: FilterPanelProps) {
    const handleLocationChange = (location: string) => {
        onFilterChange({ location })
    }

    return (
        <Card className={cn("h-full flex flex-col overflow-hidden", className)}>
            <CardHeader className="border-b bg-white/50 backdrop-blur-sm">
                <CardTitle className="text-lg font-bold text-slate-800">Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 p-6 flex-1 overflow-y-auto">
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Location</label>
                    <select
                        onChange={(e) => handleLocationChange(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white/50 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                    >
                        <option value="">All Locations</option>
                        {locations.map(loc => (
                            <option key={loc} value={loc}>{loc}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Search</label>
                    <Input
                        placeholder="Search by name..."
                        disabled
                        className="bg-white/50 border-slate-200 focus:ring-primary/20"
                    />
                    <p className="text-xs text-slate-400 mt-1">Name search coming soon</p>
                </div>
            </CardContent>
        </Card>
    )
}
