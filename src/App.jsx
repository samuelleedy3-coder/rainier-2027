import { useState } from 'react'
import { useProfile } from './hooks/useProfile'
import { useWorkouts } from './hooks/useWorkouts'
import { useHikes } from './hooks/useHikes'
import BottomNav from './components/BottomNav'
import ProfileSelect from './screens/ProfileSelect'
import Dashboard from './screens/Dashboard'
import WeeklyPlan from './screens/WeeklyPlan'
import Progress from './screens/Progress'
import Logistics from './screens/Logistics'
import Reminders from './screens/Reminders'

export default function App() {
  const { profile, choose, reset } = useProfile()
  const [tab, setTab] = useState('dashboard')
  const workouts = useWorkouts()
  const hikes = useHikes()

  if (!profile) return <ProfileSelect onChoose={choose} />

  const screen = () => {
    switch (tab) {
      case 'dashboard':  return <Dashboard profile={profile} workouts={workouts} hikes={hikes} />
      case 'week':       return <WeeklyPlan profile={profile} workouts={workouts} />
      case 'progress':   return <Progress workouts={workouts} hikes={hikes} />
      case 'logistics':  return <Logistics />
      case 'settings':   return <Reminders profile={profile} onSwitchProfile={reset} />
      default:           return null
    }
  }

  return (
    <>
      <div className="flex-1 overflow-hidden flex flex-col">
        {screen()}
      </div>
      <BottomNav active={tab} onSelect={setTab} />
    </>
  )
}
