// SEED DATA FOR DEMO PURPOSES
// Preloaded trips representing diverse operational outcomes.
window.INITIAL_MOCK_TRIPS = [
  {
    id: "trip_1716584200000",
    driverName: "Marcus Vance",
    vehicleId: "TRK-204",
    routeCode: "Chicago to Philadelphia",
    date: "2026-05-24",
    rawNotes: "Departed Chicago terminal at 05:00. Clear conditions all the way down I-80. Made one scheduled fueling stop in Ohio. Driver logged 760 miles total. Delivered cargo to the Philly distributor 45 minutes ahead of schedule. The receiver, Mr. Henderson, was extremely satisfied with the early drop-off and noted the driver was highly professional. Clean signature received. No mechanical anomalies reported.",
    summary: {
      origin: "Chicago",
      destination: "Philadelphia",
      distance: "760 miles",
      distanceVal: 760,
      rating: 5,
      sentiment: "Positive",
      issues: [],
      nextActions: [
        { id: "act_1_1", text: "Confirm receiver signature upload in billing portal", completed: true },
        { id: "act_1_2", text: "Approve standard fuel surcharge invoice for TRK-204", completed: false }
      ]
    }
  },
  {
    id: "trip_1716670600000",
    driverName: "Elena Rostova",
    vehicleId: "TRK-410",
    routeCode: "Denver to Salt Lake City",
    date: "2026-05-25",
    rawNotes: "Route was challenging due to a sudden winter storm on the I-80 mountain pass outside Laramie. Encountered severe blizzard delays, forcing a 2-hour layover at a truck stop. Total distance driven was 520 miles. Near Evanston, the engine coolant temperature warning indicator flickered on twice. Delivery was made 3 hours late. Customer (Dave at SLC Warehouse) was understanding of the weather but rated our reliability a 3-star due to the production line stoppage. Need to inspect the radiator.",
    summary: {
      origin: "Denver",
      destination: "Salt Lake City",
      distance: "520 miles",
      distanceVal: 520,
      rating: 3,
      sentiment: "Neutral",
      issues: ["Severe Blizzard Delays", "Engine Coolant Temp flickering"],
      nextActions: [
        { id: "act_2_1", text: "Schedule radiator pressure-test and coolant flush for TRK-410", completed: false },
        { id: "act_2_2", text: "Submit storm delay incident waiver to warehouse billing coordinator", completed: false },
        { id: "act_2_3", text: "Inspect tread depth of winter tyres on TRK-410", completed: true }
      ]
    }
  },
  {
    id: "trip_1716757000000",
    driverName: "David Kalu",
    vehicleId: "TRK-809",
    routeCode: "Atlanta to Miami",
    date: "2026-05-26",
    rawNotes: "Drove 660 miles under heavy rainfall. Upon arrival at the Miami docks, the supervisor, Sarah, noted water ingress on the rear panel door seal. Unfortunately, two pallets of high-value electronic components in the rear were water-soaked and damaged. Customer was extremely furious, rated the delivery 1-star, and threatened to raise a credit chargeback immediately. We took photos and driver completed an incident report form. Urgent maintenance required on the truck door.",
    summary: {
      origin: "Atlanta",
      destination: "Miami",
      distance: "660 miles",
      distanceVal: 660,
      rating: 1,
      sentiment: "Negative",
      issues: ["Rear Door Seal Leak", "Electronics Pallet Water Damage", "1-Star Customer Rating & Chargeback Threat"],
      nextActions: [
        { id: "act_3_1", text: "Dispatch TRK-809 to maintenance shop for rear door seal weatherstripping replacement", completed: false },
        { id: "act_3_2", text: "Coordinate immediate replacement shipment of the 2 electronics pallets with Miami logistics team", completed: false },
        { id: "act_3_3", text: "Initiate cargo insurance claim process for water ingress damage", completed: false },
        { id: "act_3_4", text: "Arrange manager-to-manager follow-up call with customer billing supervisor to prevent chargeback", completed: false }
      ]
    }
  },
  {
    id: "trip_1716843400000",
    driverName: "Aisha Patel",
    vehicleId: "TRK-105",
    routeCode: "Seattle to Portland",
    date: "2026-05-27",
    rawNotes: "Regional run of 175 miles down I-5. Experienced heavy bumper-to-bumper morning gridlock through Tacoma, adding 45 minutes of idling. Arrived on time despite congestion. The cargo recipient, Brenda, was exceptionally friendly, offered the driver coffee, and gave a glowing 5-star review. She mentioned they would like to lock in this same regional dispatch route every Tuesday morning if possible.",
    summary: {
      origin: "Seattle",
      destination: "Portland",
      distance: "175 miles",
      distanceVal: 175,
      rating: 5,
      sentiment: "Positive",
      issues: ["Tacoma Gridlock Delay"],
      nextActions: [
        { id: "act_4_1", text: "Prepare contract extension for Brenda's Seattle-Portland Tuesday repeat route", completed: false },
        { id: "act_4_2", text: "Assign Aisha Patel as preferred driver for this account", completed: true }
      ]
    }
  }
];

// RAW NOTE TEMPLATES FOR THE DEMONSTRATOR FORM FILLER
window.FORM_NOTE_TEMPLATES = {
  normal: {
    driverName: "Gregory Peck",
    vehicleId: "TRK-302",
    routeCode: "Houston to Dallas",
    date: new Date().toISOString().split('T')[0],
    notes: "Total trip length logged at 240 miles. Very smooth highway run. Departed terminal on time and encountered zero road blockages. Made the dropoff at the commercial retail center on schedule. Customer was incredibly happy with the quick delivery, gave a solid 5 stars, and mentioned the driver was very helpful loading the boxes. Truck performed excellently."
  },
  issue: {
    driverName: "Sarah Jenkins",
    vehicleId: "TRK-711",
    routeCode: "Phoenix to Las Vegas",
    date: new Date().toISOString().split('T')[0],
    notes: "Drove 300 miles across the desert route. Extreme desert heat (105F) caused tire pressure anomalies and we had to stop near Kingman. Verified left rear tire was leaking slowly due to a minor puncture. Patched on-site but delayed us by 90 minutes. Customer rated the delivery 3-stars due to the delay, but praised Sarah's clear communication updates. Tire needs full replacement in Vegas depot before next dispatch."
  },
  complaint: {
    driverName: "Aidan O'Connor",
    vehicleId: "TRK-550",
    routeCode: "Boston to New York",
    date: new Date().toISOString().split('T')[0],
    notes: "Logged 220 miles on this run. Encountered extreme bumper-to-bumper congestion entering the Bronx which put us 2 hours late. Upon delivery, the customer, Frank, was highly frustrated with the delay. When opening the trailer, he discovered that three fragile boxes in the load were smashed due to improper stacking by the loading crew. He was extremely angry, rated us 1-star, and is demanding a full invoice refund. Need to check load securing guidelines."
  }
};
