import { weeklySpecial } from '../weeklySpecial.js'

// A thali's round photo: this week's, unless another thali is given
export default function ThaliPlate({ thali = weeklySpecial, className = '' }) {
  const { image, width, height } = thali.thali.photo
  return <img className={`ws-plate ${className}`.trim()} src={image} width={width} height={height} alt="" />
}
