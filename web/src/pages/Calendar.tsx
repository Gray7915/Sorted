import FullCalendar from '@fullcalendar/react';

import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import listPlugin from '@fullcalendar/react/list';
import interactionPlugin from '@fullcalendar/react/interaction';
import themePlugin from "@fullcalendar/react/themes/monarch";
import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/monarch/theme.css'
import "@fullcalendar/react/themes/monarch/palettes/purple.css";

export default function Home() {
  return (
    <div>
       <FullCalendar
        plugins={[
          themePlugin,
          dayGridPlugin,
          timeGridPlugin,
          listPlugin,
          interactionPlugin,
        ]}
        initialView="dayGridMonth"
        colorScheme="dark"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
        }}

     

        // Calendar styling
        height="auto"
        contentHeight="auto"
        dayMaxEvents={3}
        fixedWeekCount={false}
        weekends={true}
        nowIndicator={true}
        expandRows={true}

        // Interaction
        selectable={true}
        selectMirror={true}
        editable={true}
        eventStartEditable={true}
        eventDurationEditable={true}

        // Date selection
        dateClick={(info) => {
          console.log('Clicked:', info.dateStr)
        }}

        select={(info) => {
          console.log('Selected:', info.startStr, info.endStr)
        }}

        // Event styling and sample events
        events={[
          {
            title: 'Court Hearing - Smith v Jones',
            start: '2026-11-15T10:00:00',
            classNames: ['court-date'],
          },
          {
            title: 'Discovery Deadline',
            start: '2026-11-18',
            allDay: true,
            classNames: ['deadline'],
          },
          {
            title: 'Client Meeting',
            start: '2026-11-20T14:00:00',
            classNames: ['meeting'],
          },
          {
            title: 'Review Case Documents',
            start: '2026-11-22T09:00:00',
            classNames: ['reminder'],
          },
        ]}
      />
    </div>
  )
}