import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { resetSensorStore, useSensorStore } from '@/store/sensor-store'
import { SettingsPage } from './settings-page'

const temperatureField = (name: string) =>
  within(screen.getByRole('group', { name: /temperatura/i })).getByRole('textbox', { name })

describe('SettingsPage', () => {
  beforeEach(() => resetSensorStore())

  it('shows a validation error and keeps the stored thresholds', async () => {
    const user = userEvent.setup()
    render(<SettingsPage />)

    const critical = temperatureField('Crítico')
    await user.clear(critical)
    await user.type(critical, '20')
    await user.click(screen.getByRole('button', { name: /guardar/i }))

    expect(critical).toHaveAttribute('aria-invalid', 'true')
    expect(critical).toHaveAccessibleDescription(/más extremo/i)
    expect(useSensorStore.getState().thresholds.temperature.critical).toBe(35)
  })

  it('saves valid thresholds', async () => {
    const user = userEvent.setup()
    render(<SettingsPage />)

    const warning = temperatureField('Advertencia')
    await user.clear(warning)
    await user.type(warning, '28')
    await user.click(screen.getByRole('button', { name: /guardar/i }))

    expect(useSensorStore.getState().thresholds.temperature.warning).toBe(28)
  })
})
