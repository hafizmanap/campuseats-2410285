import { useEffect, useState } from 'react'

// Lab 9 B3: keep the install event, so our own button can open the install dialog.
export function useInstallPrompt() {
    const [promptEvent, setPromptEvent] = useState(null)

    useEffect(() => {
        function onBeforeInstall(e) {
            e.preventDefault() // stop the browser's mini-infobar; we decide when
            setPromptEvent(e)
        }
        
        function onInstalled() {
            setPromptEvent(null) // installed: hide the button
        }
        
        window.addEventListener('beforeinstallprompt', onBeforeInstall)
        window.addEventListener('appinstalled', onInstalled)
        
        return () => {
            window.removeEventListener('beforeinstallprompt', onBeforeInstall)
            window.removeEventListener('appinstalled', onInstalled)
        }
    }, [])

    async function install() {
        if (!promptEvent) return
        
        promptEvent.prompt() // the browser's install dialog
        
        await promptEvent.userChoice // 'accepted' or 'dismissed' (works only once)
        
        setPromptEvent(null)
    }

    return { canInstall: promptEvent !== null, install }
}
