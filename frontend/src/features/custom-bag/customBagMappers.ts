import type { CustomBagRequestDetail } from './customBagRequestApi'
import type { BagConfiguration } from './three/bagConfiguration'

export function mapToBagConfiguration(
  request: CustomBagRequestDetail,
  logoImage: string | null
): BagConfiguration {
  return {
    bagType: request.bagType,
    size: request.size,
    material: request.material,
    bodyColor: request.bodyColor,
    pocketColor: request.pocketColor,
    strapColor: request.strapColor,
    frontPocket: request.frontPocket,
    sidePockets: request.sidePockets,
    compartmentCount: request.compartmentCount,
    laptopPadding: request.laptopPadding,
    waterResistant: request.waterResistant,
    logoImage,
    logoPosition: request.logoPosition ?? 'UPPER_FRONT',
    customText: request.customText ?? '',
    textColor: request.textColor ?? 'WHITE',
    textPosition: request.textPosition ?? 'CENTER',
  }
}
