export function isConstrainedDevice() {
  const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory
  return (navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4)||(memory!==undefined&&memory<=4)
}

