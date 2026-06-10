import { createClient } from '@supabase/supabase-js'
import { fakerPT_BR as faker } from '@faker-js/faker'
import * as dotenv from 'dotenv'
import * as path from 'path'

// Carregar variáveis de ambiente locais
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('❌ Falta de variáveis de ambiente. NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias.')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
})

async function seed() {
  console.log('🌱 Iniciando seed da base de dados Laundax...')

  // 1. Criar Franquias
  console.log('🏢 Criando franquias...')
  const franchisesToCreate = Array.from({ length: 3 }).map(() => ({
    name: `Laundax - ${faker.location.city()}`
  }))

  const { data: franchises, error: fErr } = await supabase.from('franchises').insert(franchisesToCreate).select()
  if (fErr || !franchises) {
    console.error('Erro ao criar franquias:', fErr)
    return
  }

  // 2. Criar Pacotes
  console.log('📦 Criando pacotes...')
  const packagesToCreate = [
    { name: 'Pacote Básico', description: 'Até 10 peças comuns. Camisetas, calças, etc.', price_cents: 4990, active: true },
    { name: 'Pacote Família', description: 'Até 30 peças comuns.', price_cents: 12990, active: true },
    { name: 'Pacote Premium', description: 'Peças delicadas, vestidos de festa, ternos.', price_cents: 19990, active: true },
  ]
  const { data: packages, error: pErr } = await supabase.from('packages').insert(packagesToCreate).select()
  if (pErr || !packages) {
    console.error('Erro ao criar pacotes:', pErr)
    return
  }

  // 3. Criar Clientes (Customer) e Endereços (Address)
  console.log('👥 Criando clientes e endereços...')
  const customersList = []
  
  for (const franchise of franchises) {
    // 5 clientes por franquia
    for (let i = 0; i < 5; i++) {
      const { data: customer, error: cErr } = await supabase.from('customers').insert({
        franchise_id: franchise.id,
        name: faker.person.fullName(),
        phone: faker.phone.number(),
        email: faker.internet.email()
      }).select().single()

      if (cErr || !customer) {
        console.error('Erro ao criar cliente:', cErr)
        continue
      }
      customersList.push(customer)

      // Criar 1 a 2 endereços por cliente
      const numAddresses = faker.number.int({ min: 1, max: 2 })
      for (let j = 0; j < numAddresses; j++) {
        await supabase.from('addresses').insert({
          customer_id: customer.id,
          label: j === 0 ? 'Residencial' : 'Trabalho',
          street: faker.location.street(),
          number: faker.location.buildingNumber(),
          complement: faker.helpers.arrayElement([null, 'Apto 101', 'Casa 2', 'Bloco B']),
          neighborhood: faker.location.county(),
          city: faker.location.city(),
          state: 'SP',
          zip_code: faker.location.zipCode()
        })
      }
    }
  }

  // 4. Criar Rols
  console.log('📋 Criando Rols e Peças (Rol Items)...')
  for (const customer of customersList) {
    // Cada cliente tem 1 ou 2 rols
    const numRols = faker.number.int({ min: 1, max: 2 })
    
    // Buscar um endereço do cliente
    const { data: addrs } = await supabase.from('addresses').select('id').eq('customer_id', customer.id).limit(1)
    const addressId = addrs?.[0]?.id

    for (let i = 0; i < numRols; i++) {
      const selectedPackage = faker.helpers.arrayElement(packages)
      const status = faker.helpers.arrayElement(['open', 'checked_out', 'delivered'])
      
      const { data: rol, error: rErr } = await supabase.from('rols').insert({
        franchise_id: customer.franchise_id,
        customer_id: customer.id,
        address_id: addressId,
        package_id: selectedPackage.id,
        status: status as 'open' | 'checked_out' | 'delivered',
        notes: faker.helpers.arrayElement([null, 'Lavar roupas brancas separadas', 'Cuidado especial com as golas', 'Urgência na entrega']),
        checked_out_at: status !== 'open' ? new Date().toISOString() : null
      }).select().single()

      if (rErr || !rol) {
        console.error('Erro ao criar rol:', rErr)
        continue
      }

      // Criar 3 a 8 peças (items) pro rol
      const numItems = faker.number.int({ min: 3, max: 8 })
      const itemsToCreate = Array.from({ length: numItems }).map(() => ({
        rol_id: rol.id,
        description: faker.commerce.productName(),
        color: faker.color.human(),
        defect: faker.helpers.arrayElement([null, 'Furo', 'Mancha', 'Botão faltando']),
        observation: faker.helpers.arrayElement([null, 'Secar à sombra', 'Lavar à mão'])
      }))

      await supabase.from('rol_items').insert(itemsToCreate)
    }
  }

  console.log('✅ Seed finalizado com sucesso!')
}

seed()
