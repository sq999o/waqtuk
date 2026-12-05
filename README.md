# KFUPM Clinic System
A command-line clinic management system built for the ICS 202 Data Structures course.
The system uses only custom data structures. No Java collections like HashMap, PriorityQueue, or LinkedList are used for storage.
## Data Structures Implemented
- Singly Linked List
- Linked Stack
- Linked Queue
- Max Heap
- Hash Table (separate chaining)
- AVL Tree
- Naive string matching
- KMP string matching
## Features
The system supports the following operations:
**Patients**
- ADD_PATIENT, FIND_PATIENT, DELETE_PATIENT
**Appointments**
- ADD_APPT, CANCEL_APPT, FIND_APPT, VIEW_DAY, VIEW_RANGE
**Walk-in Queue**
- ADD_WALKIN, VIEW_WALKINS
**Urgent Heap**
- ADD_URGENT, PEEK_URGENT, VIEW_URGENTS
**Serving Patients**
- SERVE_NEXT (serves urgent first, then walk-ins, then earliest appointment)
- Logs every served visit
**Visit Log**
- PRINT_LOG
- SEARCH_LOG_NAIVE, SEARCH_LOG_KMP (search notes by pattern)
**Undo**
- UNDO (reverses last ADD_APPT, CANCEL_APPT, ADD_WALKIN, ADD_URGENT, or SERVE_NEXT)
## How to Run
The main class is `kfupm.clinic.ClinicSystem`. Run it and use the CLI to type commands.
Type `HELP` to see all commands. Type `EXIT` to quit.
## Project Structure
- `ds/` - All custom data structures (AVLTree, HashTable, MaxHeap, LinkedQueue, LinkedStack, SinglyLinkedList)
- `service/` - ClinicServiceImpl (main logic) and string matchers (NaiveMatcher, KMPMatcher)
- `parser/` - CommandTokenizer and CommandDispatcher (do not modify)
- `model/` - Data records (Patient, Appointment, VisitLogEntry, etc.)
- `api/` - Result wrapper
Only files inside `ds/` and `service/` are implemented by students. The rest are provided.
## Rules
- No Java built-in collections for storage (HashMap, TreeMap, PriorityQueue, LinkedList, Stack, ArrayList is only used for returning views).
- All data structures are built from scratch.
- The project must run without crashing; unsupported operations show `[NOT SUPPORTED]`.
