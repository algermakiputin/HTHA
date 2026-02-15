import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

interface AddPropertyFormProps {
  onAddProperty: (property: {
    address: string;
    price: number;
    description: string;
    suburb: string;
  }) => void;
  onClose: () => void;
}

export function AddPropertyForm({ onAddProperty, onClose }: AddPropertyFormProps) {
  const [address, setAddress] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [suburb, setSuburb] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!address || !price || !description || !suburb) {
      return;
    }

    onAddProperty({
      address,
      price: parseFloat(price),
      description,
      suburb,
    });

    // Reset form
    setAddress("");
    setPrice("");
    setDescription("");
    setSuburb("");
  };

  return (
    <div className="bg-white h-full flex flex-col border-l border-slate-200">
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        <h2 className="text-slate-900">Add New Property</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 flex-1 overflow-y-auto">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="address" className="text-slate-700">
              Property Address
            </Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main St, City"
              required
              className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="suburb" className="text-slate-700">
              Suburb
            </Label>
            <Input
              id="suburb"
              value={suburb}
              onChange={(e) => setSuburb(e.target.value)}
              placeholder="Suburb name"
              required
              className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price" className="text-slate-700">
              Sale Price
            </Label>
            <Input
              id="price"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="500000"
              required
              className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-slate-700">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the property..."
              rows={6}
              required
              className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 resize-none"
            />
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200">
          <Button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            Add Property
          </Button>
        </div>
      </form>
    </div>
  );
}
