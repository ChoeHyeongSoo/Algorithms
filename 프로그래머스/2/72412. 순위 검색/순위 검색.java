import java.util.*;

class Solution {
    public int[] solution(String[] info, String[] query) {
        int[] answer = new int[query.length];
        Map<String, List<Integer>> db = new HashMap<>();
        
        for (String s : info) { // 값 기록
            
            String[] p = s.split(" ");
            for (int mask = 0; mask < (1 << 4); mask ++) { // 비트마스킹을 활용하여 - 에 해당하는 경우 모두 삽입
                StringBuilder sb = new StringBuilder();
                for (int check = 0; check < 4; check++)
                    sb.append((mask & (1 << check)) != 0 ? "-" : p[check]);
                
                db.computeIfAbsent(sb.toString(), k -> new ArrayList<>()).add(Integer.parseInt(p[4]));
            }
        }
        
        for (List<Integer> v : db.values()) Collections.sort(v); // 오름차순 정렬
        
        for (int i = 0; i < query.length; i++) {
            query[i] = query[i].replace(" and ", "");
            String[] tmp = query[i].split(" "); // Input과 정답을 분리
            
            List<Integer> curr = db.get(tmp[0]);
            answer[i] = (curr == null) ? 0 : curr.size() - lowerbound(curr, Integer.parseInt(tmp[1]));
        }
        
        return answer;
    }
    
    public int lowerbound(List<Integer> list, int x) { // 점수 조건 만족하는 범위 수 찾기
    int left = 0, right = list.size();  // right는 size()에서 시작

    while (left < right) {
        int mid = (left + right) / 2;

        if (list.get(mid) < x) {
            left = mid + 1;
        } else {
            right = mid; // right가 mid - 1 이 아님을 주의 ! x값이 여러개일 수 있다. 
        }
    }
    return left;
    }
}