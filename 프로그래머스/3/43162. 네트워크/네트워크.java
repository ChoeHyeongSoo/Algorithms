import java.util.*;

class Solution {
    public int solution(int n, int[][] computers) {
        int answer = 0;
        
        boolean[] visit = new boolean[n];
        
        Deque<Integer> q = new ArrayDeque<>();
        
        for (int i = 0; i < n; i++) {
            
            if (visit[i]) continue;
            visit[i] = true;
            q.offer(i);
        
            while (!q.isEmpty()) {
            
                int curr = q.poll();
            
                for (int check = 0; check < n; check++) {
                    if (visit[check] || computers[curr][check] == 0) continue;
                
                    visit[check] = true;
                    q.offer(check);
                }
            }
            answer++;
        }
        
        return answer;
    }
}