import { Badge } from "./ui/badge";
import { Card } from "./ui/card";

export interface Property {
  id: string;
  address: string;
  price: number;
  description: string;
  suburb: string;
}

interface PropertyCardProps {
  property: Property;
  status: "Above Average" | "Below Average" | "Equal";
}

export function PropertyCard({ property, status }: PropertyCardProps) {
  const statusColors = {
    "Above Average": "bg-green-500/10 text-green-700 border-green-500/20",
    "Below Average": "bg-red-500/10 text-red-700 border-red-500/20",
    "Equal": "bg-slate-500/10 text-slate-700 border-slate-500/20",
  };

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow border-slate-200">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-slate-900 mb-1">{property.address}</h3>
          <p className="text-indigo-600">${property.price.toLocaleString()}</p>
        </div>
        <Badge
          className={`${statusColors[status]} border`}
          variant="secondary"
        >
          {status}
        </Badge>
      </div>
      <p className="text-slate-600 text-sm line-clamp-2">
        {property.description}
      </p>
      <div className="mt-4 pt-4 border-t border-slate-100">
        <span className="text-xs text-slate-500">Suburb: {property.suburb}</span>
      </div>
    </Card>
  );
}
