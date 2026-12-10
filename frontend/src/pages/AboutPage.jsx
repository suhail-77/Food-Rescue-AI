import React from 'react'
import { Link } from 'react-router-dom'
import { PLATFORM_IMAGES } from '../config/foodImages'

const AboutPage = () => {
  const steps = [
    {
      num: '01',
      title: 'Donors List Surplus',
      text: 'Local kitchens, bakeries, and markets post available food items with quantity and pickup address.',
    },
    {
      num: '02',
      title: 'NGOs Reserve Safely',
      text: 'Verified NGOs reserve available listings with atomic claim-lock protection against double booking.',
    },
    {
      num: '03',
      title: 'Volunteers Deliver',
      text: 'Volunteers pick up food crates and mark rescue tasks completed upon delivery.',
    },
  ]

  return (
    <div className="space-y-6">
      <section className="bg-white border border-[#DCDAD0] rounded-xl overflow-hidden">
        <img
          src={PLATFORM_IMAGES.communityKitchen.src}
          alt={PLATFORM_IMAGES.communityKitchen.alt}
          className="w-full h-60 object-cover"
        />
        <div className="p-6 space-y-3">
          <h1 className="text-2xl font-bold text-[#1B2A22]">About Hyperlocal Food Rescue</h1>
          <p className="text-sm text-[#526158] leading-relaxed max-w-2xl">
            Hyperlocal Food Rescue connects local food donors with nearby NGOs and volunteers so surplus edible food reaches community kitchens instead of going to waste.
          </p>
          <Link
            to="/donations"
            className="inline-block bg-[#265C40] hover:bg-[#1D4731] text-white text-sm font-semibold px-4 py-2 rounded-lg"
          >
            Browse Donations
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((s) => (
          <article key={s.num} className="bg-white border border-[#DCDAD0] rounded-xl p-5 space-y-1.5">
            <span className="text-xs font-bold text-[#265C40]">Step {s.num}</span>
            <h2 className="font-bold text-[#1B2A22] text-base">{s.title}</h2>
            <p className="text-xs text-[#526158] leading-relaxed">{s.text}</p>
          </article>
        ))}
      </section>
    </div>
  )
}

export default AboutPage
