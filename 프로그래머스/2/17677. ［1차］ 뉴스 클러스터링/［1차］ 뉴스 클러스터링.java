import java.util.*;

class Solution {
    public int solution(String str1, String str2) {
        
        str1 = str1.toLowerCase();
        str2 = str2.toLowerCase();
        int first = 0, second = 0;
        
        Map<String, Integer> S1 = new HashMap<>(), S2 = new HashMap<>();
        
        for (int i = 0; i < str1.length() -1; i++) {
            char a = str1.charAt(i), b = str1.charAt(i + 1);
            if (a < 'a' || a > 'z' || b < 'a' || b > 'z') continue;
            
            String sub = str1.substring(i, i + 2);
            S1.put(sub.toString(), S1.getOrDefault(sub, 0) + 1);
            first++;
        }
        
        for (int i = 0; i < str2.length() -1; i++) {
            char a = str2.charAt(i), b = str2.charAt(i + 1);
            if (a < 'a' || a > 'z' || b < 'a' || b > 'z') continue;
            
            String sub = str2.substring(i, i + 2);
            S2.put(sub.toString(), S2.getOrDefault(sub, 0) + 1);
            second++;
        }
        
        if (S1.size() == 0 && S2.size() == 0) return 65536; // 공집합 예외 처리
        
        // 교집합 판정
        double inter = 0;
        for (String s : S1.keySet()) {
            
            int other = S2.getOrDefault(s, 0);
            if (other > 0) inter += Math.min(S1.get(s), other);
        }
        
        double union = first + second - inter;
        
        int ans = (int)(inter/union * 65536);
        
        return ans;
    }
}