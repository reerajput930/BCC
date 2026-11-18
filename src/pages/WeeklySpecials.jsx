import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router'
import { useT } from '../i18n.js'
import { siteInfo } from '../siteInfo.js'
import { currentThaliId, thaliById } from '../weeklySpecial.js'
import ThaliPlate from '../components/ThaliPlate.jsx'

// Where the dishes sit along the road, after the design (1440px wide): x = centre of the photo
// in % of the width, y = its centre in px at 1440px wide, size = its width in %, side = where
// its text goes, dot = the road's dot beside it, in photo widths from its centre; before =
// points [x %, y px] the road curves through on its way to the dot, so it goes round the photos
// as in the design (wide screens only). A thali with fewer dishes uses the first slots.
const slots = [
  { x: 45.3, y: 242, size: 16.4, side: 'right', dot: [-0.89, 0], before: [[28, 60]] },
  { x: 35.9, y: 626, size: 14.6, side: 'right', dot: [-1, -0.13] },
  { x: 58.7, y: 882, size: 15.5, side: 'right', dot: [-0.92, 0.18], before: [[25, 800]] },
  { x: 52.6, y: 1417, size: 15.3, side: 'right', dot: [-0.84, -0.35], before: [[48.7, 1065]] },
  { x: 30.5, y: 1732, size: 17.5, side: 'right', dot: [-0.73, -0.35] },
  { x: 56.2, y: 2198, size: 19.3, side: 'left', dot: [0.07, -0.8], before: [[14, 1800], [24, 1930], [36, 1985]] },
  { x: 60.7, y: 2591, size: 15, side: 'left', dot: [1.09, 0.13], before: [[80, 2125], [89.5, 2331]] },
  { x: 45.7, y: 3181, size: 17, side: 'left', dot: [0.78, 0], before: [[62, 2884]] },
]
const milestones = [
  { x: 23, y: 183 },
  { x: 41.6, y: 1074 },
  { x: 70, y: 2884 },
]

// The road for a number of dishes: its slots, milestones and height (in px at 1440px wide),
// flipped left to right when it starts on the right
function roadLayout(count, mirror) {
  const flip = (x) => (mirror ? 100 - x : x)
  const used = slots.slice(0, count).map((slot) => ({
    ...slot,
    x: flip(slot.x),
    side: mirror ? { left: 'right', right: 'left' }[slot.side] : slot.side,
    dot: [mirror ? -slot.dot[0] : slot.dot[0], slot.dot[1]],
    before: slot.before?.map(([x, y]) => [flip(x), y]),
  }))
  const height = used.at(-1).y + 320
  return {
    slots: used,
    height,
    milestones: milestones.filter(({ y }) => y < height - 250).map(({ x, y }) => ({ x: flip(x), y })),
  }
}

// A smooth line through the points (Catmull-Rom, as cubic Bézier curves)
function smoothPath(points) {
  let d = `M${points[0].x},${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]]
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }
    d += ` C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`
  }
  return d
}

// How much to turn the vehicle's picture (in degrees) for its direction along the road (0 = to
// the right) and the distance it has come: the pictures face down the page or up it, or – like
// the round coracle – spin as they go
const SAMPLE_STEP = 6 // px between the points measured along the road
const turn = {
  down: (angle) => angle - 90,
  up: (angle) => angle + 90,
  spin: (angle, distance) => distance * 0.4, // a full turn every 900px of road
}

// Draws the road from the vehicle through the dots beside the dishes, and drives the vehicle
// along it as the page scrolls, keeping it level with the middle of the screen
function useRoad(road, heading, mirror) {
  const journeyRef = useRef(null)
  const pathRef = useRef(null)
  const vehicleRef = useRef(null)
  const roadRef = useRef(null)

  useEffect(() => {
    const journey = journeyRef.current
    const path = pathRef.current
    const vehicle = vehicleRef.current
    const drive = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let samples = [] // points along the road, with the lowest y reached so far
    let start = null // the vehicle's own centre, where the road begins
    let frame = 0

    const layout = () => {
      vehicle.style.transform = ''
      const box = journey.getBoundingClientRect()
      const centre = (element) => {
        const r = element.getBoundingClientRect()
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }
      }
      start = centre(vehicle)
      const roadBox = roadRef.current.getBoundingClientRect()
      const dots = [...journey.querySelectorAll('.ws-dish__dot')].map(centre)
      const last = dots.at(-1)
      // the design's bends and the mirroring, on wide screens where the dishes sit as designed
      const wide = window.matchMedia('(min-width: 761px)').matches
      const inward = wide && mirror ? -1 : 1
      const bend = ([x, y]) => ({
        x: roadBox.left - box.left + (x / 100) * roadBox.width,
        y: roadBox.top - box.top + (y / road.height) * roadBox.height,
      })
      // After the last dot the road runs off the bottom. When that dot sits above or below its
      // photo, it first goes round the photo's side (the one its dot leans to, away from the text).
      const lastPhoto = [...journey.querySelectorAll('.ws-dish__media')].at(-1).getBoundingClientRect()
      const photo = {
        x: lastPhoto.left + lastPhoto.width / 2 - box.left,
        y: lastPhoto.top + lastPhoto.height / 2 - box.top,
        radius: lastPhoto.width / 2,
      }
      const aboveOrBelow = Math.abs(last.y - photo.y) > photo.radius
      const side = last.x >= photo.x ? 1 : -1
      const exitX = photo.x + side * (photo.radius + box.width * 0.07)
      const end = aboveOrBelow
        ? [
            { x: exitX, y: photo.y },
            { x: exitX, y: roadBox.bottom - box.top },
          ]
        : [{ x: last.x + inward * box.width * 0.04, y: roadBox.bottom - box.top }]
      const points = [
        start,
        // down the edge to where the road section begins
        { x: start.x + inward * box.width * 0.02, y: roadBox.top - box.top },
        ...dots.flatMap((dot, i) => [...(wide ? (road.slots[i].before ?? []).map(bend) : []), dot]),
        ...end,
      ]
      path.ownerSVGElement.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
      path.setAttribute('d', smoothPath(points))

      const length = path.getTotalLength()
      samples = []
      let lowest = -Infinity
      for (let at = 0; at <= length; at += SAMPLE_STEP) {
        const { x, y } = path.getPointAtLength(at)
        lowest = Math.max(lowest, y)
        samples.push({ x, y, lowest })
      }
      update()
    }

    const update = () => {
      frame = 0
      if (!drive || !samples.length) return
      const target = window.innerHeight / 2 - journey.getBoundingClientRect().top
      // the first point of the road that reaches the middle of the screen
      let low = 0
      let high = samples.length - 1
      while (low < high) {
        const mid = (low + high) >> 1
        if (samples[mid].lowest < target) low = mid + 1
        else high = mid
      }
      const at = samples[low]
      const before = samples[Math.max(0, low - 3)]
      const after = samples[Math.min(samples.length - 1, low + 3)]
      const angle = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI
      const rotate = heading ? ` rotate(${turn[heading](angle, low * SAMPLE_STEP)}deg)` : ''
      vehicle.style.transform = `translate(${at.x - start.x}px, ${at.y - start.y}px)${rotate}`
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const resizeObserver = new ResizeObserver(() => layout())
    resizeObserver.observe(journey)
    // A picture that finishes loading can still move the dots or the vehicle's start: redraw
    // (load events don't bubble, so this listens on the way down)
    const onLoad = () => layout()
    journey.addEventListener('load', onLoad, true)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      journey.removeEventListener('load', onLoad, true)
      window.removeEventListener('scroll', onScroll)
    }
  }, [road, heading, mirror])

  return { journeyRef, pathRef, vehicleRef, roadRef }
}

// A regional thali's page: hero, "Did you know?", then its dishes along a road
export default function WeeklySpecials({ id }) {
  const special = thaliById(id)
  const { region, intro, hero, fact, thali, vehicle, milestone, dishes, mirrorRoad = false } = special
  const road = useMemo(() => roadLayout(dishes.length, mirrorRoad), [dishes.length, mirrorRoad])
  const { journeyRef, pathRef, vehicleRef, roadRef } = useRoad(road, vehicle.heading, mirrorRoad)
  const { t, pathTo } = useT()
  const art = (place) =>
    hero.art
      .filter((piece) => piece.place === place)
      .map((piece) => (
        <img
          key={piece.image}
          className={`ws-hero__art ws-hero__art--${id}`}
          src={piece.image}
          width={piece.width}
          height={piece.height}
          alt=""
        />
      ))

  return (
    <div className={`ws-page ws-page--${id}${mirrorRoad ? ' ws-page--mirror-road' : ''}`}>
      {/* DRAFT SEO texts, until the client's copy for this page arrives */}
      <title>{`${thali.name} · ${t({ de: 'Thali der Woche', en: 'Weekly Specials' })} · ${siteInfo.name}`}</title>
      <meta
        name="description"
        content={t({
          de: `${thali.name}: ${t(thali.lead)} Jede Woche ein regionales Thali aus einer anderen Ecke Indiens – frisch gekocht in Stuttgart.`,
          en: `${thali.name}: ${t(thali.lead)} A regional thali from a different corner of India every week – cooked fresh in Stuttgart.`,
        })}
      />

      <section className={`ws-hero${hero.mirror ? ' ws-hero--mirror' : ''}`} aria-labelledby="ws-title">
        <div className="ws-hero__text" data-reveal={hero.mirror ? 'right' : 'left'}>
          <p className="ws-hero__back">
            <Link to={pathTo('weekly')}>{t({ de: '← Alle Thalis', en: '← All thalis' })}</Link>
            {id === currentThaliId && (
              <span className="ws-hero__badge">{t({ de: 'Diese Woche', en: 'This week' })}</span>
            )}
          </p>
          <h1 id="ws-title" className="ws-hero__title">
            {region} <span>{t({ de: 'Thali der Woche', en: 'Weekly Special' })}</span>
          </h1>
          <p className="ws-hero__intro">
            <strong>{t(intro.lead)}</strong> {t(intro.rest)}
          </p>
          {art('below-text')}
        </div>
        <div className="ws-hero__visual">
          {art('behind-plate')}
          <img
            className="ws-hero__plate"
            src={hero.photo.image}
            width={hero.photo.width}
            height={hero.photo.height}
            alt={thali.name}
          />
        </div>
      </section>

      <section className="ws-fact" aria-label={t({ de: 'Wusstest du?', en: 'Did you know?' })}>
        <div data-reveal="left">
          <p className="ws-fact__eyebrow">{t({ de: 'Wusstest du?', en: 'Did You Know?' })}</p>
          <p className="ws-fact__title">
            <strong>{t(fact.place)}</strong> {t(fact.rest)}
          </p>
        </div>
        <img
          className="ws-fact__art"
          data-reveal="right"
          src={fact.image}
          width={fact.width}
          height={fact.height}
          alt=""
        />
      </section>

      <div ref={journeyRef} className="ws-journey">
        <svg className="ws-journey__road" aria-hidden="true" focusable="false">
          <path ref={pathRef} />
        </svg>

        <section className="ws-thali" aria-labelledby="ws-thali-title">
          <img
            ref={vehicleRef}
            className="ws-vehicle"
            src={vehicle.image}
            width={vehicle.width}
            height={vehicle.height}
            alt=""
            style={{ '--vehicle-w': vehicle.size }}
          />
          <div className="ws-thali__text">
            <h2 id="ws-thali-title" className="ws-thali__title">
              {thali.name}
              <span className="ws-thali__dot">.</span>
            </h2>
            <p className="ws-thali__local" lang={thali.lang}>
              {thali.localName}
            </p>
            <p className="ws-thali__intro">
              <strong>{t(thali.lead)}</strong> {t(thali.rest)}
            </p>
          </div>
          <ThaliPlate thali={special} className="ws-thali__plate" />
        </section>

        <div ref={roadRef} className="ws-road" style={{ '--road-height': road.height }}>
          {road.milestones.map(({ x, y }, i) => (
            <img
              key={i}
              className="ws-milestone"
              src={milestone.image}
              width={milestone.width}
              height={milestone.height}
              alt=""
              style={{ '--x': x, '--y': y }}
            />
          ))}
          <ol
            className="ws-road__dishes"
            aria-label={t({ de: `Gerichte des ${thali.name}`, en: `Dishes of the ${thali.name}` })}
          >
            {road.slots.map((slot, i) => {
              const dish = dishes[i]
              return (
                <li
                  key={dish.name}
                  className={`ws-dish ws-dish--${slot.side}`}
                  style={{
                    '--x': slot.x,
                    '--y': slot.y,
                    '--size': slot.size,
                    '--slot-dot-x': slot.dot[0],
                    '--slot-dot-y': slot.dot[1],
                  }}
                >
                  <div className="ws-dish__media">
                    <img src={dish.image} alt="" />
                    <span className="ws-dish__dot" aria-hidden="true" />
                  </div>
                  <div className="ws-dish__text">
                    <h3 className="ws-dish__name">{dish.name}</h3>
                    <p className="ws-dish__local" lang={thali.lang}>
                      {dish.localName}
                    </p>
                    <p className="ws-dish__about">{t(dish.text)}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </div>
  )
}
