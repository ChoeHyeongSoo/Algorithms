import java.util.*;

class Solution {
    public String[] solution(String[] record) {
        
        HashMap<String, String> member = new HashMap<>();
        Deque<String[]> q = new ArrayDeque<>();
        
        for (String line : record) {
            
            StringTokenizer st = new StringTokenizer(line);
            
            String operation = st.nextToken();
            String uid = st.nextToken();
            
            if (operation.equals("Leave")) {
                
                q.offer(new String[]{operation, uid});
                
            } else {
                
                String name = st.nextToken();
                
                member.put(uid, name);
                
                if (operation.equals("Enter")) q.offer(new String[]{operation, uid});
                    
            }
        }
        
        String[] answer = new String[q.size()];
        int idx = 0;
        
        while (!q.isEmpty()) {
            
            String[] tmp = q.poll();
            
            if (tmp[0].equals("Enter")) answer[idx++] = member.get(tmp[1]) + "님이 들어왔습니다.";
            else answer[idx++] = member.get(tmp[1]) + "님이 나갔습니다.";
        }
        
        
        return answer;
    }
}