export const serviceCategories = [
  { id: 1, name: "Plumbing", icon: "MdPlumbing" },
  { id: 2, name: "Electrical", icon: "MdElectricalServices" },
  { id: 3, name: "Cleaning", icon: "MdCleaningServices" },
  { id: 4, name: "Carpentry", icon: "MdHandyman" },
  { id: 5, name: "Painting", icon: "MdFormatPaint" },
  { id: 6, name: "Gardening", icon: "MdYard" },
];

export const services = [
  {
    id: 1,
    title: "Expert Plumbing Repairs",
    category: "Plumbing",
    provider: "John Doe",
    rating: 4.8,
    reviews: 124,
    price: "$50/hr",
    image: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&q=80&w=600",
    description: "Professional plumbing services for all your home needs. Fixing leaks, unclogging drains, and more.",
  },
  {
    id: 2,
    title: "Home Electrical Setup",
    category: "Electrical",
    provider: "Jane Smith",
    rating: 4.9,
    reviews: 89,
    price: "$65/hr",
    image: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&q=80&w=600",
    description: "Safe and reliable electrical installations and repairs by certified professionals.",
  },
  {
    id: 3,
    title: "Deep House Cleaning",
    category: "Cleaning",
    provider: "Clean & Co.",
    rating: 4.7,
    reviews: 210,
    price: "$30/hr",
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600",
    description: "Thorough deep cleaning services for your entire home, ensuring a spotless environment.",
  },
  {
    id: 4,
    title: "Custom Furniture Making",
    category: "Carpentry",
    provider: "Mike Johnson",
    rating: 4.6,
    reviews: 56,
    price: "$45/hr",
    image: "https://images.unsplash.com/photo-1611099661413-43187c35e381?auto=format&fit=crop&q=80&w=600",
    description: "Bespoke carpentry services, custom furniture, and wooden fixture repairs.",
  },
  {
    id: 5,
    title: "Interior Wall Painting",
    category: "Painting",
    provider: "Colors Inc.",
    rating: 4.8,
    reviews: 145,
    price: "$40/hr",
    image: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=600",
    description: "High-quality interior and exterior painting services to give your home a fresh look.",
  },
  {
    id: 6,
    title: "Lawn Mowing & Care",
    category: "Gardening",
    provider: "Green Thumbs",
    rating: 4.9,
    reviews: 312,
    price: "$35/hr",
    image: "https://images.unsplash.com/photo-1416879598555-2791f681329a?auto=format&fit=crop&q=80&w=600",
    description: "Regular lawn maintenance, pruning, and complete gardening solutions.",
  }
];

export const users = [
  { id: 1, name: "Alice Brown", role: "User", email: "alice@example.com", status: "Active" },
  { id: 2, name: "John Doe", role: "Provider", email: "john@example.com", status: "Active" },
  { id: 3, name: "Jane Smith", role: "Provider", email: "jane@example.com", status: "Active" },
  { id: 4, name: "Bob Wilson", role: "User", email: "bob@example.com", status: "Inactive" },
];

export const serviceRequests = [
  { id: 101, user: "Alice Brown", service: "Expert Plumbing Repairs", date: "2026-05-01", status: "Pending" },
  { id: 102, user: "Bob Wilson", service: "Home Electrical Setup", date: "2026-05-02", status: "Accepted" },
  { id: 103, user: "Charlie Davis", service: "Deep House Cleaning", date: "2026-05-03", status: "Completed" },
  { id: 104, user: "Alice Brown", service: "Lawn Mowing & Care", date: "2026-05-04", status: "Rejected" },
]; 