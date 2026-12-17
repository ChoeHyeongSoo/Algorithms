import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.StringTokenizer;
public class Main{
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        n = Integer.parseInt(st.nextToken());

        // pre : V L R | in : L V R | post : L R V
        // 중심 기준으로 좌 / 우 분할 하여 원상 복구
        // post는 루트 파악 가능. in은 루트 기준으로 서브트리 크기 파악 가능
        inoder = new int[n]; postorder = new int[n]; position = new int[n+1];

        // st = new StringTokenizer(br.readLine());
        // for (int i = 0; i < n; i++) inoder[i] = Integer.parseInt(st.nextToken());

        st = new StringTokenizer(br.readLine()); // inorder의 순회 줄이기 위해 위치만 바로 저장
        for (int i = 0; i < n; i++) position[Integer.parseInt(st.nextToken())] = i;

        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) postorder[i] = Integer.parseInt(st.nextToken());

        sb = new StringBuilder();
        reverse(0, n-1, 0, n-1);

        System.out.println(sb.toString());
    }
    static int n;
    static int[] inoder, postorder, position;
    static StringBuilder sb;

    public static void reverse(int in_s, int in_e, int post_s, int post_e) {
        
        if (in_s > in_e) return; // 종료 조건 설정 !!!
        
        int root = postorder[post_e];

        sb.append(root).append(' ');
        int idx = position[root];
        int left_sub_size = idx - in_s;
        
        reverse(in_s, idx - 1, post_s, post_s + left_sub_size - 1);
        reverse(idx + 1, in_e, post_s + left_sub_size, post_e - 1);
    }
}