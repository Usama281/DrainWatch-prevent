export const navigation = [
  { href: "/services", label: "Services" },
  { href: "/industries", label: "Industries" },
  { href: "/contracts", label: "Maintenance plans" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/about", label: "About" },
];

export const services = [
  { title: "Drainage cleaning", description: "Planned drain channel cleaning, blockage removal, desilting and routine condition checks.", icon: "droplet" },
  { title: "Manhole & sewerage", description: "Site-level inspection, blockage reporting and scheduled maintenance with appropriately qualified specialists.", icon: "network" },
  { title: "Commercial sanitation", description: "Agreed sanitation schedules for shared areas, commercial facilities and managed properties.", icon: "sparkles" },
  { title: "Preventive maintenance", description: "Recurring inspections, documented checklists and practical follow-up recommendations.", icon: "calendar" },
] as const;

export const industries = ["Shopping malls", "Housing societies", "Commercial buildings", "Offices", "Universities & institutions", "Industrial facilities"];

export const contractTypes = [
  { title: "One-time maintenance", description: "A clearly scoped cleaning or maintenance project for a specific site requirement." },
  { title: "Monthly maintenance", description: "Scheduled monthly visits based on the property, agreed scope and operating needs." },
  { title: "Quarterly maintenance", description: "Planned maintenance every three months with documented site observations." },
  { title: "Annual maintenance contract", description: "A longer-term maintenance programme with agreed schedules, reporting and renewal terms." },
  { title: "Emergency maintenance", description: "Urgent response subject to staff, equipment and operational availability." },
];
