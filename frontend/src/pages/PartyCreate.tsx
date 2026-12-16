import { useNavigate } from 'react-router-dom'
import PartyForm from '../components/PartyForm'
import { createParty, type PartyInput } from '../services/partyService'

function PartyCreate() {
  const navigate = useNavigate()

  async function handleSubmit(partyData: PartyInput) {
    const party = await createParty(partyData)
    navigate(`/parties/${party.id}`)
  }

  return <PartyForm backHref="/parties" onSubmit={handleSubmit} />
}

export default PartyCreate
