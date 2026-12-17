class Solution {
    public int solution(int[] numbers, int target) {
        ans = 0;
        limit = numbers.length;
        
        dfs(0, 0, target, numbers);
        
        return ans;
    }
    
    static int ans, limit;
    
    static public void dfs(int idx, int sum, int target, int[] numbers) {
        
        if (idx == limit) { // 종료 조건
            ans = (sum == target) ? ans+1 : ans;
            return;
        }
        
        dfs(idx + 1, sum + numbers[idx], target, numbers);
        
        dfs(idx + 1, sum - numbers[idx], target, numbers);
        
    }
}