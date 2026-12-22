/** Every person, email and order here is fictional. */

export interface Teammate {
  id: string;
  name: string;
  photo: string;
  online: boolean;
}

export const teammates: Teammate[] = [
  { id: "maya", name: "Maya Brooks", photo: "/photos/team-2.jpg", online: true },
  { id: "claire", name: "Claire Novak", photo: "/photos/team-1.jpg", online: true },
  { id: "daniel", name: "Daniel Reyes", photo: "/photos/team-3.jpg", online: false },
  { id: "rosa", name: "Rosa Jimenez", photo: "/photos/team-4.jpg", online: true },
];

/** The teammate using the Inbox in this demo. */
export const ME = "maya";

export const teammate = (id?: string | null) => teammates.find((t) => t.id === id) ?? teammates[0];
export const firstName = (name: string) => name.split(" ")[0];

export interface Order {
  number: string;
  item: string;
  total: string;
  status: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  location: string;
  photo: string;
  since: string;
  orders: Order[];
}

export const customers: Customer[] = [
  {
    id: "emma",
    name: "Emma Carter",
    email: "emma.carter@example.com",
    location: "Portland, Oregon",
    photo: "/photos/customer-1.jpg",
    since: "Customer for 2 years",
    orders: [
      { number: "4821", item: "Arc floor lamp", total: "$129.00", status: "Out for delivery" },
      { number: "4836", item: "Fig & cedar candle", total: "$32.00", status: "Being packed" },
      { number: "4790", item: "Stoneware cup set", total: "$49.00", status: "Delivered" },
    ],
  },
  {
    id: "marcus",
    name: "Marcus Tan",
    email: "marcus.tan@example.com",
    location: "Austin, Texas",
    photo: "/photos/customer-2.jpg",
    since: "Customer for 8 months",
    orders: [
      { number: "4817", item: "Marigold armchair", total: "$420.00", status: "Delivered" },
      { number: "4702", item: "Stoneware cup set", total: "$49.00", status: "Delivered" },
    ],
  },
  {
    id: "adrian",
    name: "Adrian Costa",
    email: "adrian.costa@example.com",
    location: "Miami, Florida",
    photo: "/photos/customer-3.jpg",
    since: "Customer for 3 years",
    orders: [
      { number: "4829", item: "Arc floor lamp, set of 4", total: "$516.00", status: "Being packed" },
      { number: "4655", item: "Fig & cedar candle", total: "$32.00", status: "Delivered" },
    ],
  },
  {
    id: "nina",
    name: "Nina Park",
    email: "nina.park@example.com",
    location: "Seattle, Washington",
    photo: "/photos/customer-4.jpg",
    since: "New customer",
    orders: [{ number: "4833", item: "Fig & cedar candle", total: "$32.00", status: "On its way" }],
  },
  {
    id: "leo",
    name: "Leo Haddad",
    email: "leo.haddad@example.com",
    location: "Chicago, Illinois",
    photo: "/photos/customer-5.jpg",
    since: "Customer for 1 year",
    orders: [
      { number: "4808", item: "Arc floor lamp", total: "$129.00", status: "Delivered" },
      { number: "4771", item: "Marigold armchair", total: "$420.00", status: "Delivered" },
    ],
  },
];

export const customer = (id: string) => customers.find((c) => c.id === id) ?? customers[0];

/** The signed-in shopper on the store website. */
export const VISITOR = customers[0];

export const visitorAddress = { street: "1480 Juniper Street, Apt 3", city: "Portland", state: "OR", zip: "97209" };
