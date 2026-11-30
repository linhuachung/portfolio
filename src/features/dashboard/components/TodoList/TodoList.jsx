'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { SectionHead, SectionNote, SectionTitle } from '../../styles/Overview.styles';
import { TodoCopy, TodoDue, TodoRow, TodoRows } from './TodoList.styles';

const dueLabel = todo => {
  if ( todo.kind !== 'reply' ) {return { text: 'Site content', tone: 'muted' };}
  if ( todo.waitingDays >= 2 ) {return { text: `Waiting ${todo.waitingDays} days`, tone: 'late' };}
  return { text: todo.waitingDays === 1 ? 'Since yesterday' : 'Today', tone: 'soon' };
};

export default function TodoList( { todos } ) {
  return (
    <Box component="section" aria-labelledby="todo-title">
      <SectionHead>
        <SectionTitle component="h2" id="todo-title">To do</SectionTitle>
        <SectionNote component="p">{ todos.length || 'Nothing' }</SectionNote>
      </SectionHead>
      { todos.length ? (
        <TodoRows component="ul">
          { todos.map( ( todo, index ) => {
            const due = dueLabel( todo );
            return (
              <TodoRow component="li" key={ todo.id }>
                <TodoDue component="p" data-tone={ due.tone }>{ due.text }</TodoDue>
                <TodoCopy>
                  <Typography component="p">{ todo.title }</Typography>
                  <Typography component="p">{ todo.detail }</Typography>
                </TodoCopy>
                <Button
                  component={ NextLink }
                  href={ todo.href }
                  size="small"
                  variant={ index === 0 && todo.kind === 'reply' ? 'contained' : 'outlined' }
                  color="inherit"
                  data-primary={ index === 0 && todo.kind === 'reply' || undefined }
                >
                  { todo.action }
                </Button>
              </TodoRow>
            );
          } ) }
        </TodoRows>
      ) : (
        <SectionNote component="p" sx={ { pt: 2 } }>Nothing waiting. Messages that need a reply show up here first.</SectionNote>
      ) }
    </Box>
  );
}
