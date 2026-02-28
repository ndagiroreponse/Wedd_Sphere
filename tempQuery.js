const prisma = require('./prisma/client').default;
async function main() {
  const slots = await prisma.availability.findMany({where:{vendorId:'68604d91614da5c383e0e93f'}});
  console.log(JSON.stringify(slots, null, 2));
}
main().finally(()=>process.exit());
