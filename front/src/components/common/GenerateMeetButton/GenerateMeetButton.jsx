import styles from "./GenerateMeetButton.module.css"
import { useState } from "react";

import CloseIcon from "@/assets/Close.svg?react"
import CopyIcon from "@/assets/Copy.svg?react"

import Toast from '@/components/ui/Toast/Toast'


function generateMeetLink() {
    // https://meet.jit.si/meet_3f7a3c2b-18d0-4f3e-bb12-91e44e1c2e22
    const random_token = crypto.randomUUID()
    return `https://meet.jit.si/meet_${random_token}`
}


export default function GenerateMeetButton({onGenerate, onDelete, link=null}) {
    const [showLink, setShowLink] = useState(false)
    const [meetLink, setMeetLink] = useState(link || null)
    const [showIsCopied, setShowIsCopied] = useState(false)

    function handleGenerateLink() {
        const new_link = generateMeetLink()
        setMeetLink(new_link)
        setShowLink(true)
        onGenerate(new_link)
    }

    function handleDeleteLink() {
        setMeetLink(null)
        setShowLink(false)
        onDelete()
    }

    async function handleCopyLink() {
        await navigator.clipboard.writeText(meetLink || "");
        setShowIsCopied(true)
    }

    return (
        <div className={styles.generate_meet_button_wrapper}>
            {showLink ?
            <div className={styles.link_options}>
                <div className={styles.link_data}>
                    <a href={meetLink}>Join meet</a>
                    <div className={styles.link_preview}>{meetLink}</div>
                </div>
                <div className={styles.link_buttons}>
                    <button onClick={handleCopyLink}><CopyIcon/></button>
                    <button onClick={handleDeleteLink}><CloseIcon/></button>
                   
                </div>
            </div>
            :
            <div className={styles.create_meet_button_wrapper}>
                <button onClick={handleGenerateLink}>
                    Add video conference Jitsi
                </button>
            </div>
            }
           <Toast
                message="Link copied"
                show={showIsCopied}
                onClose={() => setShowIsCopied(false)}
            />
        </div>
    )
}