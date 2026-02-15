import { useState, useMemo, useEffect } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { PropertyCard, Property } from "./components/PropertyCard";
import { AddPropertyForm } from "./components/AddPropertyForm";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";

type RemoteProperty = {
  id: number | string;
  address: any;
  salePrice: number;
  description?: string;
  suburb?: string;
  suburbAvg?: number | null;
  relationToSuburbAvg?: string;
};

const initialProperties: Property[] = [];

export default function App() {
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [searchSuburb, setSearchSuburb] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchProps = async (suburb?: string) => {
      setLoading(true);
      try {
        const params = suburb ? `?suburb=${encodeURIComponent(suburb)}` : "";
        const res = await fetch(`${API_BASE}/properties${params}`);
        const body = await res.json();
        const rows: RemoteProperty[] = body.results || [];
        const mapped: Property[] = rows.map((r) => ({
          id: String(r.id),
          address:
            typeof r.address === "string"
              ? r.address
              : r.address && r.address.street
                ? r.address.street
                : JSON.stringify(r.address),
          price: r.salePrice,
          description: r.description || "",
          suburb:
            r.suburb || (typeof r.address === "object" ? r.address.suburb : ""),
        }));
        if (mounted) setProperties(mapped);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("Failed fetching properties", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    // initial load
    fetchProps(searchSuburb || undefined);

    return () => {
      mounted = false;
    };
  }, []);

  // refetch when searchSuburb changes (simple effect)
  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_BASE}/properties${searchSuburb ? `?suburb=${encodeURIComponent(searchSuburb)}` : ""}`,
        );
        const body = await res.json();
        const rows: RemoteProperty[] = body.results || [];
        const mapped: Property[] = rows.map((r) => ({
          id: String(r.id),
          address:
            typeof r.address === "string"
              ? r.address
              : r.address && r.address.street
                ? r.address.street
                : JSON.stringify(r.address),
          price: r.salePrice,
          description: r.description || "",
          suburb:
            r.suburb || (typeof r.address === "object" ? r.address.suburb : ""),
        }));
        setProperties(mapped);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("Failed fetching properties", err);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchSuburb]);

  // Calculate average price per suburb
  const suburbAverages = useMemo(() => {
    const averages: Record<string, number> = {};
    const counts: Record<string, number> = {};

    properties.forEach((property) => {
      if (!averages[property.suburb]) {
        averages[property.suburb] = 0;
        counts[property.suburb] = 0;
      }
      averages[property.suburb] += property.price;
      counts[property.suburb]++;
    });

    Object.keys(averages).forEach((suburb) => {
      averages[suburb] = averages[suburb] / counts[suburb];
    });

    return averages;
  }, [properties]);

  // Determine property status
  const getPropertyStatus = (
    property: Property,
  ): "Above Average" | "Below Average" | "Equal" => {
    const average = suburbAverages[property.suburb];
    const threshold = average * 0.05; // 5% threshold for "equal"

    if (property.price > average + threshold) return "Above Average";
    if (property.price < average - threshold) return "Below Average";
    return "Equal";
  };

  // Filter properties by suburb
  const filteredProperties = useMemo(() => {
    if (!searchSuburb.trim()) return properties;
    return properties.filter((property) =>
      property.suburb.toLowerCase().includes(searchSuburb.toLowerCase()),
    );
  }, [properties, searchSuburb]);

  const handleAddProperty = async (newProperty: {
    address: string;
    price: number;
    description: string;
    suburb: string;
  }) => {
    try {
      const payload = {
        address: { street: newProperty.address, suburb: newProperty.suburb },
        salePrice: newProperty.price,
        description: newProperty.description,
        suburb: newProperty.suburb,
      };
      const res = await fetch(`${API_BASE}/properties`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      const added: Property = {
        id: String(body.id),
        address:
          typeof body.address === "string"
            ? body.address
            : body.address && body.address.street
              ? body.address.street
              : JSON.stringify(body.address),
        price: body.salePrice,
        description: body.description || "",
        suburb:
          body.suburb ||
          (typeof body.address === "object"
            ? body.address.suburb
            : newProperty.suburb),
      };
      setProperties((p) => [...p, added]);
      setShowForm(false);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Failed to add property", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-slate-900 mb-1">Property Management</h1>
              <p className="text-slate-600 text-sm">
                Manage and track real estate properties
              </p>
            </div>
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Property
            </Button>
          </div>
        </header>

        {/* Search Bar */}
        <div className="px-8 py-6 bg-white border-b border-slate-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input
              type="text"
              placeholder="Filter by suburb..."
              value={searchSuburb}
              onChange={(e) => setSearchSuburb(e.target.value)}
              className="pl-10 border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Property Grid */}
        <main className="flex-1 px-8 py-6 overflow-y-auto">
          {filteredProperties.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500">
                No properties found. {searchSuburb && "Try a different search."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  status={getPropertyStatus(property)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Sidebar Form */}
      {showForm && (
        <div className="w-96 flex-shrink-0">
          <AddPropertyForm
            onAddProperty={handleAddProperty}
            onClose={() => setShowForm(false)}
          />
        </div>
      )}
    </div>
  );
}
